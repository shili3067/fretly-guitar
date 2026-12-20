import React, { useMemo, useState } from 'react';
import { CHAPTER1_LESSONS, CHAPTER1_MODULES } from '../../fitness/anatomy-chapter1-courses.js';
import { CHAPTER2_GROUPS, CHAPTER2_LESSONS } from '../../fitness/anatomy-chapter2-courses.js';
import { ANATOMICAL_MUSCLES, FITNESS_MODULES } from '../../fitness/fitness-data.js';
import { LESSON_DETAILS } from '../../fitness/fitness-lesson-details.js';
import { UnifiedCourseShell } from '../common/UnifiedCourseShell.jsx';
import { BiomechanicsWidgetHost } from './BiomechanicsWidgets.jsx';
import { FitnessIcon } from './FitnessIcons.jsx';

const muscleById = new Map(ANATOMICAL_MUSCLES.map(m => [m.id, m]));

/**
 * 健身与运动科学体系课程舞台（基于 UnifiedCourseShell 统一课程系统）
 * 第一章：《骨骼与肌肉》（5 模块 · 20 课）
 * 第二章：《肌肉群与动作》（6 组 · 24 课）
 * 专题延展：代谢与内分泌、营养、盆底功能、全局整合
 */
export function FitnessCurriculum({ completedModuleIds = [], onCompleteModule, onGainExp }) {
  const [mode, setMode] = useState('main'); // 'main' | 'special'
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
  const [quizAnswers, setQuizAnswers] = useState({});

  const mainTracks = useMemo(
    () => [
      {
        id: 'ch1',
        tabLabel: '第一章 · 骨骼肌肉 (20)',
        title: '第一章 · 骨骼与肌肉',
        modules: CHAPTER1_MODULES,
        lessons: CHAPTER1_LESSONS,
      },
      {
        id: 'ch2',
        tabLabel: '第二章 · 肌群动作 (24)',
        title: '第二章 · 肌肉群与动作',
        modules: CHAPTER2_GROUPS,
        lessons: CHAPTER2_LESSONS,
      },
    ],
    [],
  );

  const handleCompleteMainLesson = (lesson, source) => {
    if (completedModuleIds.includes(lesson.id)) return;
    const gained = onCompleteModule?.(lesson.id);
    if (gained !== false) {
      const points = source === 'quiz' ? 25 : 20;
      const reason = source === 'quiz'
        ? `解锁并掌握第 ${lesson.lessonNum} 课《${lesson.title.split('：')[0]}》`
        : `完成第 ${lesson.lessonNum} 课实操打卡`;
      onGainExp?.(points, reason);
    }
  };

  const selectedAtlasMuscle = muscleById.get(selectedAtlasMuscleId);

  const renderFitnessExtra = lesson => (
    <>
      <BiomechanicsWidgetHost
        widget={lesson.widget}
        selectedMuscleId={selectedAtlasMuscleId}
        onSelectMuscle={setSelectedAtlasMuscleId}
      />

      {lesson.widget === 'muscleMap' && selectedAtlasMuscle && (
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
    </>
  );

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

  if (mode === 'main') {
    return (
      <UnifiedCourseShell
        tracks={mainTracks}
        initialTrackId="ch1"
        completedIds={completedModuleIds}
        sequentialLock
        theme="fitness"
        expLabel="+25 EXP"
        practiceTitle="今天的动手练习，30 秒"
        onCompleteLesson={handleCompleteMainLesson}
        renderLessonExtra={renderFitnessExtra}
        renderTrackActions={
          <button
            type="button"
            role="tab"
            aria-selected={false}
            onClick={() => setMode('special')}
          >
            专题延展 ({FITNESS_MODULES.length})
          </button>
        }
      />
    );
  }

  return (
    <div className="fit-curriculum-stage ch1-studio-shell">
      <div className="curriculum-sidebar-menu ch1-sidebar" role="navigation" aria-label="课程章节导航">
        <div className="ch1-track-switch is-three" role="tablist" aria-label="课程体系切换">
          <button type="button" role="tab" aria-selected={false} onClick={() => setMode('main')}>
            返回主线章节 (44)
          </button>
          <button type="button" role="tab" aria-selected className="is-active">
            专题延展 ({FITNESS_MODULES.length})
          </button>
        </div>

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
      </div>

      <div className="curriculum-content-pane ch1-reading-pane" role="region" aria-label="课程正文阅读">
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
      </div>
    </div>
  );
}
