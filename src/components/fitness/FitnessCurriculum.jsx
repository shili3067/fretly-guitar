import React, { useMemo, useState } from 'react';
import { CHAPTER1_LESSONS, CHAPTER1_MODULES } from '../../fitness/anatomy-chapter1-courses.js';
import { CHAPTER2_GROUPS, CHAPTER2_LESSONS } from '../../fitness/anatomy-chapter2-courses.js';
import { ANATOMICAL_MUSCLES, FITNESS_MODULES } from '../../fitness/fitness-data.js';
import { LESSON_DETAILS } from '../../fitness/fitness-lesson-details.js';
import { BiomechanicsWidgetHost } from './BiomechanicsWidgets.jsx';
import { FitnessIcon } from './FitnessIcons.jsx';

const muscleById = new Map(ANATOMICAL_MUSCLES.map(m => [m.id, m]));

/**
 * 健身与运动科学体系课程舞台（全平铺 + 逐课顺序解锁）
 * 第一章：《骨骼与肌肉》（5 模块 · 20 课）
 * 第二章：《肌肉群与动作》（6 组 · 24 课）
 * 专题延展：代谢与内分泌、营养、盆底功能、全局整合
 */
export function FitnessCurriculum({ completedModuleIds = [], onCompleteModule, onGainExp }) {
  const [track, setTrack] = useState('ch1'); // 'ch1' | 'ch2' | 'special'

  // 主线当前课 ID
  const [activeCh1LessonId, setActiveCh1LessonId] = useState(CHAPTER1_LESSONS[0].id);
  const [activeCh2LessonId, setActiveCh2LessonId] = useState(CHAPTER2_LESSONS[0].id);
  const [lockHint, setLockHint] = useState('');
  const [selectedAtlasMuscleId, setSelectedAtlasMuscleId] = useState('pectoralis_major');

  // 扩展专题（mod_0..mod_5）状态
  const [activeModId, setActiveModId] = useState(FITNESS_MODULES[0].id);
  const [activeSpecialLessonId, setActiveSpecialLessonId] = useState(FITNESS_MODULES[0].lessons[0].id);
  const [feynmanNotes, setFeynmanNotes] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('fitness_feynman_notes'));
      return saved && typeof saved === 'object' ? saved : {};
    } catch {
      return {};
    }
  });

  // 通用自测状态：{ [itemId]: selectedOptionIndex }
  const [quizAnswers, setQuizAnswers] = useState({});

  const isChapterMode = track === 'ch1' || track === 'ch2';
  const currentModules = track === 'ch2' ? CHAPTER2_GROUPS : CHAPTER1_MODULES;
  const currentLessons = track === 'ch2' ? CHAPTER2_LESSONS : CHAPTER1_LESSONS;
  const activeLessonId = track === 'ch2' ? activeCh2LessonId : activeCh1LessonId;
  const setActiveLessonId = track === 'ch2' ? setActiveCh2LessonId : setActiveCh1LessonId;

  const isLessonUnlocked = (lessons, index) => {
    if (index === 0) return true;
    const prev = lessons[index - 1];
    return Boolean(prev && completedModuleIds.includes(prev.id));
  };

  const activeIndex = useMemo(
    () => Math.max(0, currentLessons.findIndex(l => l.id === activeLessonId)),
    [currentLessons, activeLessonId],
  );
  const activeLesson = currentLessons[activeIndex] || currentLessons[0];
  const activeModule = useMemo(
    () => currentModules.find(m => m.id === activeLesson.moduleId) || currentModules[0],
    [currentModules, activeLesson],
  );

  const chapterDoneCount = useMemo(
    () => currentLessons.filter(l => completedModuleIds.includes(l.id)).length,
    [currentLessons, completedModuleIds],
  );
  const chapterProgressPct = Math.round((chapterDoneCount / currentLessons.length) * 100);

  const canGoNext = activeIndex < currentLessons.length - 1 && isLessonUnlocked(currentLessons, activeIndex + 1);

  const handleSelectLesson = (les, idx) => {
    if (!isLessonUnlocked(currentLessons, idx)) {
      const prev = currentLessons[idx - 1];
      setLockHint(`第 ${les.lessonNum} 课已锁定：请先完成第 ${prev?.lessonNum ?? idx} 课《${prev?.title.split('：')[0] || ''}》的打卡或自测即可解锁。`);
      return;
    }
    setLockHint('');
    setActiveLessonId(les.id);
  };

  const handleSelectChapterQuiz = (lesson, optIdx) => {
    setQuizAnswers(prev => ({ ...prev, [lesson.id]: optIdx }));
    if (optIdx === lesson.quiz.answer && !completedModuleIds.includes(lesson.id)) {
      const gained = onCompleteModule?.(lesson.id);
      if (gained !== false) {
        onGainExp?.(25, `解锁并掌握第 ${lesson.lessonNum} 课《${lesson.title.split('：')[0]}》`);
      }
      setLockHint('');
    }
  };

  const handleMarkComplete = lesson => {
    if (!completedModuleIds.includes(lesson.id)) {
      const gained = onCompleteModule?.(lesson.id);
      if (gained !== false) {
        onGainExp?.(20, `完成第 ${lesson.lessonNum} 课实操打卡`);
      }
      setLockHint('');
    }
  };

  const goStep = delta => {
    const nextIdx = activeIndex + delta;
    if (nextIdx >= 0 && nextIdx < currentLessons.length) {
      handleSelectLesson(currentLessons[nextIdx], nextIdx);
    }
  };

  // 专题扩展模式数据
  const activeMod = useMemo(
    () => FITNESS_MODULES.find(m => m.id === activeModId) || FITNESS_MODULES[0],
    [activeModId],
  );
  const activeSpecialLesson = useMemo(
    () => activeMod.lessons.find(l => l.id === activeSpecialLessonId) || activeMod.lessons[0],
    [activeMod, activeSpecialLessonId],
  );
  const activeSpecialDetail = LESSON_DETAILS[activeSpecialLesson?.id];

  const handleSaveFeynman = (modId, text) => {
    const next = { ...feynmanNotes, [modId]: text };
    setFeynmanNotes(next);
    try {
      localStorage.setItem('fitness_feynman_notes', JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const selectedAtlasMuscle = muscleById.get(selectedAtlasMuscleId);

  return (
    <div className="fit-curriculum-stage ch1-studio-shell">
      {/* 左侧全平铺 + 顺序加锁目录 */}
      <div className="curriculum-sidebar-menu ch1-sidebar" role="navigation" aria-label="课程章节导航">
        <div className="ch1-track-switch is-three" role="tablist" aria-label="课程体系切换">
          <button
            type="button"
            role="tab"
            aria-selected={track === 'ch1'}
            className={track === 'ch1' ? 'is-active' : ''}
            onClick={() => { setTrack('ch1'); setLockHint(''); }}
          >
            第一章 · 骨骼肌肉 (20)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={track === 'ch2'}
            className={track === 'ch2' ? 'is-active' : ''}
            onClick={() => { setTrack('ch2'); setLockHint(''); }}
          >
            第二章 · 肌群动作 (24)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={track === 'special'}
            className={track === 'special' ? 'is-active' : ''}
            onClick={() => { setTrack('special'); setLockHint(''); }}
          >
            专题延展 ({FITNESS_MODULES.length})
          </button>
        </div>

        {isChapterMode ? (
          <>
            <div className="curriculum-sidebar-header ch1-side-progress">
              <div className="ch1-side-title-row">
                <h2>{track === 'ch2' ? '第二章 · 肌肉群与动作' : '第一章 · 骨骼与肌肉'}</h2>
                <output>{chapterDoneCount} / {currentLessons.length}</output>
              </div>
              <div className="ch1-progress-track" aria-hidden="true">
                <div className="ch1-progress-fill" style={{ width: `${chapterProgressPct}%` }} />
              </div>
            </div>

            <div className="curriculum-menu-scroll ch1-flat-scroll">
              {currentModules.map(mod => {
                const modLessons = currentLessons.filter(l => l.moduleId === mod.id);
                return (
                  <div key={mod.id} className="ch1-flat-group">
                    <div className="ch1-flat-group-head">
                      <span className="ch1-mod-badge">{mod.num} · {mod.duration || mod.range}</span>
                      <div className="ch1-mod-name">{mod.title}</div>
                    </div>
                    <div className="curriculum-lesson-links">
                      {modLessons.map(les => {
                        const globalIdx = currentLessons.findIndex(item => item.id === les.id);
                        const unlocked = isLessonUnlocked(currentLessons, globalIdx);
                        const isActive = les.id === activeLesson.id;
                        const isDone = completedModuleIds.includes(les.id);
                        return (
                          <button
                            key={les.id}
                            type="button"
                            className={`ch1-lesson-btn ${isActive ? 'is-active' : ''} ${isDone ? 'is-done' : ''} ${!unlocked ? 'is-locked' : ''}`}
                            aria-disabled={!unlocked}
                            onClick={() => handleSelectLesson(les, globalIdx)}
                          >
                            <span className="ch1-lesson-num">{String(les.lessonNum).padStart(2, '0')}</span>
                            <span className="ch1-lesson-title">{les.title}</span>
                            {isDone ? (
                              <span className="ch1-done-mark" aria-label="已完成">
                                <FitnessIcon name="check" size={13} />
                              </span>
                            ) : !unlocked ? (
                              <span className="ch1-lock-mark" aria-label="未解锁">
                                <FitnessIcon name="lock" size={12} />
                              </span>
                            ) : null}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <>
            <div className="curriculum-sidebar-header ch1-side-progress">
              <div className="ch1-side-title-row">
                <h2>系统专题延展</h2>
                <output>{FITNESS_MODULES.filter(m => completedModuleIds.includes(m.id)).length} / {FITNESS_MODULES.length}</output>
              </div>
            </div>
            <div className="curriculum-menu-scroll ch1-flat-scroll">
              {FITNESS_MODULES.map(mod => {
                const isDone = completedModuleIds.includes(mod.id);
                return (
                  <div key={mod.id} className="ch1-flat-group">
                    <div className="ch1-flat-group-head">
                      <span className="ch1-mod-badge">{mod.num} · {mod.duration}</span>
                      <div className="ch1-mod-name">{mod.title}</div>
                      {isDone && <FitnessIcon name="check" size={13} color="#22C55E" />}
                    </div>
                    <div className="curriculum-lesson-links">
                      {mod.lessons.map((les, idx) => (
                        <button
                          key={les.id}
                          type="button"
                          className={`ch1-lesson-btn ${les.id === activeSpecialLesson?.id ? 'is-active' : ''}`}
                          onClick={() => {
                            setActiveModId(mod.id);
                            setActiveSpecialLessonId(les.id);
                          }}
                        >
                          <span className="ch1-lesson-num">{String(idx + 1).padStart(2, '0')}</span>
                          <span className="ch1-lesson-title">{les.title}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* 右侧高对比正文阅读舞台 */}
      <div className="curriculum-content-pane ch1-reading-pane" role="region" aria-label="课程正文阅读">
        {lockHint && (
          <div className="ch1-lock-toast" role="alert">
            <FitnessIcon name="lock" size={15} />
            <span>{lockHint}</span>
          </div>
        )}

        {isChapterMode ? (
          <article key={activeLesson.id} className="ch1-article-container">
            <div className="ch1-lesson-topbar">
              <div className="ch1-crumb-row">
                <span className="ch1-pill-mod">{activeModule.num} · {activeModule.title}</span>
                <span className="ch1-pill-tag">{activeLesson.tag}</span>
                <span className="ch1-pill-count">第 {activeLesson.lessonNum} / {currentLessons.length} 课</span>
              </div>
              <div className="ch1-step-actions">
                <button
                  type="button"
                  className="ch1-nav-btn"
                  disabled={activeIndex === 0}
                  onClick={() => goStep(-1)}
                >
                  上一课
                </button>
                <button
                  type="button"
                  className="ch1-nav-btn is-primary"
                  disabled={!canGoNext}
                  title={!canGoNext && activeIndex < currentLessons.length - 1 ? '完成本课打卡或答对自测即可解锁下一课' : undefined}
                  onClick={() => goStep(1)}
                >
                  {activeIndex < currentLessons.length - 1 && !canGoNext ? '完成本课解锁下一课' : '下一课'}
                </button>
              </div>
            </div>

            <h1 className="ch1-lesson-heading">{activeLesson.title}</h1>

            <div className="ch1-hook-card">
              <div className="ch1-hook-label">CORE INTUITION · 原理一句话</div>
              <p>{activeLesson.hook}</p>
            </div>

            <BiomechanicsWidgetHost
              widget={activeLesson.widget}
              selectedMuscleId={selectedAtlasMuscleId}
              onSelectMuscle={setSelectedAtlasMuscleId}
            />

            {activeLesson.widget === 'muscleMap' && selectedAtlasMuscle && (
              <div className="ch1-atlas-dossier">
                <div className="ch1-dossier-head">
                  <strong>{selectedAtlasMuscle.name}</strong>
                  <span>{selectedAtlasMuscle.en}</span>
                </div>
                <div className="ch1-dossier-grid">
                  <div><span>起点 Origin</span><p>{selectedAtlasMuscle.origin}</p></div>
                  <div><span>止点 Insertion</span><p>{selectedAtlasMuscle.insertion}</p></div>
                  <div><span>力学动作 Function</span><p>{selectedAtlasMuscle.function}</p></div>
                </div>
              </div>
            )}

            <div className="ch1-sections-stack">
              {activeLesson.sections.map((sec, idx) => (
                <section key={idx} className="ch1-section-card">
                  <h3>
                    <span className="ch1-sec-index">{String(idx + 1).padStart(2, '0')}</span>
                    {sec.heading}
                  </h3>
                  <div className="ch1-sec-body">
                    {sec.body.split('\n').map((para, pIdx) => (
                      <p key={pIdx}>{para}</p>
                    ))}
                  </div>
                </section>
              ))}
            </div>

            <div className="ch1-action-pair">
              <div className="ch1-practice-card">
                <div className="ch1-card-kicker is-emerald">
                  <FitnessIcon name="activity" size={15} />
                  今天的动手练习，30 秒
                </div>
                <p>{activeLesson.practice30s}</p>
                <button
                  type="button"
                  className={`ch1-check-btn ${completedModuleIds.includes(activeLesson.id) ? 'is-done' : ''}`}
                  onClick={() => handleMarkComplete(activeLesson)}
                >
                  <FitnessIcon name="check" size={14} />
                  {completedModuleIds.includes(activeLesson.id) ? '本课已完成打卡（已解锁下一课）' : '我已上手做完，打卡并解锁下一课'}
                </button>
              </div>

              <div className="ch1-takeaways-card">
                <div className="ch1-card-kicker is-amber">
                  <FitnessIcon name="sparkle" size={15} />
                  记住三句话
                </div>
                <ol className="ch1-takeaways-list">
                  {activeLesson.takeaways.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ol>
              </div>
            </div>

            {activeLesson.quiz && (
              <div className="ch1-quiz-card">
                <div className="ch1-card-kicker is-crimson">
                  <FitnessIcon name="target" size={15} />
                  本课即时自测（答对自动完成打卡并解锁下一课 +25 EXP）
                </div>
                <p className="ch1-quiz-question">{activeLesson.quiz.question}</p>
                <div className="ch1-quiz-options">
                  {activeLesson.quiz.options.map((opt, idx) => {
                    const chosen = quizAnswers[activeLesson.id];
                    const isSelected = chosen === idx;
                    const isRight = idx === activeLesson.quiz.answer;
                    const showResult = chosen !== undefined;
                    let cls = 'ch1-quiz-opt';
                    if (showResult && isRight) cls += ' is-correct';
                    else if (isSelected && !isRight) cls += ' is-wrong';
                    return (
                      <button
                        key={idx}
                        type="button"
                        className={cls}
                        onClick={() => handleSelectChapterQuiz(activeLesson, idx)}
                      >
                        <span className="ch1-opt-letter">{String.fromCharCode(65 + idx)}</span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>
                {quizAnswers[activeLesson.id] !== undefined && (
                  <div
                    className={`ch1-quiz-feedback ${
                      quizAnswers[activeLesson.id] === activeLesson.quiz.answer ? 'is-ok' : 'is-err'
                    }`}
                  >
                    <strong>
                      {quizAnswers[activeLesson.id] === activeLesson.quiz.answer ? '判断正确：' : '再想一想：'}
                    </strong>
                    {activeLesson.quiz.explanation}
                  </div>
                )}
              </div>
            )}
          </article>
        ) : (
          <article key={activeSpecialLesson?.id} className="ch1-article-container">
            <div className="ch1-lesson-topbar">
              <div className="ch1-crumb-row">
                <span className="ch1-pill-mod">{activeMod.num} · {activeMod.title}</span>
                <span className="ch1-pill-tag">{activeSpecialLesson?.tag}</span>
              </div>
            </div>

            <h1 className="ch1-lesson-heading">{activeSpecialLesson?.title}</h1>

            <div className="ch1-hook-card">
              <div className="ch1-hook-label">EVIDENCE BRIEF · 循证摘要</div>
              <p>{activeSpecialLesson?.kicker}</p>
            </div>

            <section className="ch1-section-card">
              <h3>
                <span className="ch1-sec-index">01</span>
                核心机理展开
              </h3>
              <div className="ch1-sec-body">
                <p>{activeSpecialLesson?.text}</p>
              </div>
            </section>

            {activeSpecialDetail?.points?.length > 0 && (
              <div className="ch1-sections-stack">
                {activeSpecialDetail.points.map((pt, idx) => {
                  const [ptHeading, ptBody] = Array.isArray(pt) ? pt : [pt.heading, pt.body];
                  return (
                    <section key={idx} className="ch1-section-card">
                      <h3>
                        <span className="ch1-sec-index">{String(idx + 2).padStart(2, '0')}</span>
                        {ptHeading}
                      </h3>
                      <div className="ch1-sec-body">
                        <p>{ptBody}</p>
                      </div>
                    </section>
                  );
                })}
              </div>
            )}

            {activeSpecialDetail && (
              <div className="ch1-action-pair">
                <div className="ch1-practice-card">
                  <div className="ch1-card-kicker is-emerald">今日实操一步</div>
                  <p>{activeSpecialDetail.actionTip}</p>
                </div>
                <div className="ch1-takeaways-card">
                  <div className="ch1-card-kicker is-amber">避坑提示</div>
                  <p style={{ margin: 0, color: '#E2E8F0', lineHeight: 1.7 }}>{activeSpecialDetail.pitfall}</p>
                </div>
              </div>
            )}

            <div className="ch1-quiz-card">
              <div className="ch1-card-kicker is-crimson">
                <FitnessIcon name="book" size={15} />
                模块费曼笔记与自测：{activeMod.feynmanTask}
              </div>
              <textarea
                className="ch1-feynman-input"
                rows={3}
                placeholder="用大白话写下你对本模块核心机制的复述（本地自动保存）..."
                value={feynmanNotes[activeMod.id] || ''}
                onChange={e => handleSaveFeynman(activeMod.id, e.target.value)}
              />
              <p className="ch1-quiz-question" style={{ marginTop: 14 }}>{activeMod.quiz.question}</p>
              <div className="ch1-quiz-options">
                {activeMod.quiz.options.map((opt, idx) => {
                  const chosen = quizAnswers[activeMod.id];
                  const isRight = idx === activeMod.quiz.answer;
                  const show = chosen !== undefined;
                  let cls = 'ch1-quiz-opt';
                  if (show && isRight) cls += ' is-correct';
                  else if (chosen === idx && !isRight) cls += ' is-wrong';
                  return (
                    <button
                      key={idx}
                      type="button"
                      className={cls}
                      onClick={() => {
                        setQuizAnswers(prev => ({ ...prev, [activeMod.id]: idx }));
                        if (idx === activeMod.quiz.answer && !completedModuleIds.includes(activeMod.id)) {
                          const ok = onCompleteModule?.(activeMod.id);
                          if (ok !== false) onGainExp?.(50, `通关专题「${activeMod.title}」`);
                        }
                      }}
                    >
                      <span className="ch1-opt-letter">{String.fromCharCode(65 + idx)}</span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
              {quizAnswers[activeMod.id] !== undefined && (
                <div className={`ch1-quiz-feedback ${quizAnswers[activeMod.id] === activeMod.quiz.answer ? 'is-ok' : 'is-err'}`}>
                  {activeMod.quiz.explanation}
                </div>
              )}
            </div>
          </article>
        )}
      </div>
    </div>
  );
}
