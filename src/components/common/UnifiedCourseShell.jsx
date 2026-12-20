import React, { useMemo, useRef, useState } from 'react';
import './unified-course.css';

/**
 * 通用费曼结构课程舞台（跨领域复用：健身、香水及后续拓展模块）
 *
 * track 结构：
 * {
 *   id: string,
 *   tabLabel: string,
 *   title: string,
 *   modules: [{ id, num, duration?, range?, title }],
 *   lessons: [{
 *     id, moduleId, lessonNum, tag, title, hook,
 *     sections: [{ heading, body }],
 *     practice30s,
 *     takeaways: string[],
 *     quiz?: { question, options, answer, explanation? }
 *   }]
 * }
 */
export function UnifiedCourseShell({
  tracks = [],
  initialTrackId,
  initialLessonId,
  completedIds = [],
  sequentialLock = false,
  theme = 'fitness',
  expLabel = '+25 EXP',
  practiceTitle = '今天的动手练习，30 秒',
  onCompleteLesson,
  onLessonChange,
  renderLessonExtra,
  renderTrackActions,
  storageKey,
}) {
  const [activeTrackId, setActiveTrackId] = useState(() => {
    if (initialLessonId) {
      const found = tracks.find(t => t.lessons.some(l => l.id === initialLessonId));
      if (found) return found.id;
    }
    return initialTrackId || tracks[0]?.id;
  });
  const [activeLessonByTrack, setActiveLessonByTrack] = useState(() => {
    const initial = {};
    let savedLast = null;
    if (storageKey) {
      try {
        savedLast = JSON.parse(localStorage.getItem(storageKey))?.lastLesson ?? null;
      } catch {
        savedLast = null;
      }
    }
    for (const tr of tracks) {
      const explicit = initialLessonId && tr.lessons.find(l => l.id === initialLessonId);
      const matched = savedLast && tr.lessons.find(l => l.id === savedLast);
      const firstIncomplete = tr.lessons.find(l => !completedIds.includes(l.id));
      initial[tr.id] = (explicit || matched || firstIncomplete || tr.lessons[0])?.id;
    }
    return initial;
  });
  const [lockHint, setLockHint] = useState('');
  const [quizAnswers, setQuizAnswers] = useState({});
  const readingRef = useRef(null);

  const activeTrack = useMemo(
    () => tracks.find(t => t.id === activeTrackId) || tracks[0],
    [tracks, activeTrackId],
  );

  const currentModules = activeTrack?.modules || [];
  const currentLessons = activeTrack?.lessons || [];
  const activeLessonId = activeLessonByTrack[activeTrack?.id] || currentLessons[0]?.id;

  const isLessonUnlocked = (lessons, index) => {
    if (!sequentialLock || index === 0) return true;
    const prev = lessons[index - 1];
    return Boolean(prev && completedIds.includes(prev.id));
  };

  const activeIndex = useMemo(
    () => Math.max(0, currentLessons.findIndex(l => l.id === activeLessonId)),
    [currentLessons, activeLessonId],
  );
  const activeLesson = currentLessons[activeIndex] || currentLessons[0];
  const activeModule = useMemo(
    () => currentModules.find(m => m.id === activeLesson?.moduleId) || currentModules[0],
    [currentModules, activeLesson],
  );

  const doneCount = useMemo(
    () => currentLessons.filter(l => completedIds.includes(l.id)).length,
    [currentLessons, completedIds],
  );
  const progressPct = currentLessons.length ? Math.round((doneCount / currentLessons.length) * 100) : 0;

  const canGoNext =
    activeIndex < currentLessons.length - 1 && isLessonUnlocked(currentLessons, activeIndex + 1);

  const persistLastLesson = id => {
    if (!storageKey) return;
    try {
      const prev = JSON.parse(localStorage.getItem(storageKey)) || {};
      localStorage.setItem(storageKey, JSON.stringify({ ...prev, lastLesson: id }));
    } catch {
      // ignore
    }
  };

  const handleSelectLesson = (les, idx) => {
    if (!isLessonUnlocked(currentLessons, idx)) {
      const prev = currentLessons[idx - 1];
      setLockHint(
        `第 ${les.lessonNum} 课已锁定：请先完成第 ${prev?.lessonNum ?? idx} 课《${prev?.title.split('：')[0] || ''}》的打卡或自测即可解锁。`,
      );
      return;
    }
    setLockHint('');
    onLessonChange?.(les);
    setActiveLessonByTrack(prev => ({ ...prev, [activeTrack.id]: les.id }));
    persistLastLesson(les.id);
    readingRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectQuiz = (lesson, optIdx) => {
    setQuizAnswers(prev => ({ ...prev, [lesson.id]: optIdx }));
    if (optIdx === lesson.quiz.answer && !completedIds.includes(lesson.id)) {
      onCompleteLesson?.(lesson, 'quiz');
      setLockHint('');
    }
  };

  const handleMarkPractice = lesson => {
    if (!completedIds.includes(lesson.id)) {
      onCompleteLesson?.(lesson, 'practice');
      setLockHint('');
    }
  };

  const goStep = delta => {
    const nextIdx = activeIndex + delta;
    if (nextIdx >= 0 && nextIdx < currentLessons.length) {
      handleSelectLesson(currentLessons[nextIdx], nextIdx);
    }
  };

  if (!activeTrack || !activeLesson) return null;

  const quizQuestion = activeLesson.quiz?.question || activeLesson.quiz?.q;
  const quizChosen = quizAnswers[activeLesson.id];
  const isDone = completedIds.includes(activeLesson.id);

  return (
    <div className="uc-shell" data-course-theme={theme}>
      {/* 左侧吉他课程同款紧凑折叠目录 */}
      <aside className="uc-sidebar" role="navigation" aria-label="课程章节导航">
        <div className="uc-track-switch" role="tablist" aria-label="课程阶段切换">
          {tracks.map(tr => (
            <button
              key={tr.id}
              type="button"
              role="tab"
              title={tr.tabLabel}
              aria-selected={tr.id === activeTrack.id}
              className={tr.id === activeTrack.id ? 'is-active' : ''}
              onClick={() => {
                onLessonChange?.();
                readingRef.current?.scrollTo(0, 0);
                if (onLessonChange) persistLastLesson(activeLessonByTrack[tr.id]);
                setActiveTrackId(tr.id);
                setLockHint('');
              }}
            >
              <span>{tr.tabLabel}</span>
            </button>
          ))}
          {renderTrackActions}
        </div>

        <div className="uc-side-progress">
          <div className="uc-side-title-row">
            <h2 title={activeTrack.title}>{activeTrack.title}</h2>
            <output>{doneCount} / {currentLessons.length}</output>
          </div>
          <div className="uc-progress-track" aria-hidden="true">
            <div className="uc-progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
        </div>

        <div className="uc-flat-scroll">
          {currentModules.map(mod => {
            const modLessons = currentLessons.filter(l => l.moduleId === mod.id);
            const modDone = modLessons.filter(l => completedIds.includes(l.id)).length;
            const isCurrentMod = mod.id === activeModule?.id;
            return (
              <details key={mod.id} className="uc-chapter-group" open={isCurrentMod}>
                <summary className="uc-chapter-summary" title={`${mod.num} · ${mod.title}`}>
                  <span className="uc-summary-title">{mod.title}</span>
                  <small className="uc-summary-count">{modDone}/{modLessons.length}</small>
                </summary>
                <div className="uc-lesson-links">
                  {modLessons.map(les => {
                    const globalIdx = currentLessons.findIndex(item => item.id === les.id);
                    const unlocked = isLessonUnlocked(currentLessons, globalIdx);
                    const isActive = les.id === activeLesson.id;
                    const lesDone = completedIds.includes(les.id);
                    return (
                      <button
                        key={les.id}
                        type="button"
                        title={les.title}
                        className={`uc-lesson-btn ${isActive ? 'is-active' : ''} ${lesDone ? 'is-done' : ''} ${!unlocked ? 'is-locked' : ''}`}
                        aria-current={isActive ? 'step' : undefined}
                        aria-disabled={!unlocked}
                        onClick={() => handleSelectLesson(les, globalIdx)}
                      >
                        <span className="uc-lesson-num">{String(les.lessonNum ?? globalIdx + 1).padStart(2, '0')}</span>
                        <span className="uc-lesson-title">{les.title}</span>
                        <span className="uc-lesson-status">
                          {lesDone ? (
                            <span className="uc-done-mark" aria-label="已完成">✓</span>
                          ) : !unlocked ? (
                            <span className="uc-lock-mark" aria-label="未解锁">🔒</span>
                          ) : null}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </details>
            );
          })}
        </div>
      </aside>

      {/* 右侧高对比正文阅读舞台 */}
      <div className="uc-reading-pane" ref={readingRef} role="region" aria-label="课程正文阅读">
        {lockHint && (
          <div className="uc-lock-toast" role="alert">
            <span>🔒</span>
            <span>{lockHint}</span>
          </div>
        )}

        <article key={activeLesson.id} className="uc-article-container">
          <div className="uc-lesson-topbar">
            <div className="uc-crumb-row">
              {activeModule && <span className="uc-pill-mod">{activeModule.num} · {activeModule.title}</span>}
              {activeLesson.tag && <span className="uc-pill-tag">{activeLesson.tag}</span>}
              <span className="uc-pill-count">第 {activeLesson.lessonNum ?? activeIndex + 1} / {currentLessons.at(-1)?.lessonNum ?? currentLessons.length} 课</span>
            </div>
            <div className="uc-step-actions">
              <button
                type="button"
                className="uc-nav-btn"
                disabled={activeIndex === 0}
                onClick={() => goStep(-1)}
              >
                上一课
              </button>
              <button
                type="button"
                className="uc-nav-btn is-primary"
                disabled={!canGoNext}
                title={!canGoNext && activeIndex < currentLessons.length - 1 ? '完成本课打卡或答对自测即可解锁下一课' : undefined}
                onClick={() => goStep(1)}
              >
                {activeIndex < currentLessons.length - 1 && !canGoNext ? '完成本课解锁下一课' : '下一课'}
              </button>
            </div>
          </div>

          <h1 className="uc-lesson-heading">{activeLesson.title}</h1>

          <div className="uc-hook-card">
            <div className="uc-hook-label">CORE INTUITION · 原理一句话</div>
            <p>{activeLesson.hook}</p>
          </div>

          {renderLessonExtra?.(activeLesson)}

          <div className="uc-sections-stack">
            {(activeLesson.sections || []).map((sec, idx) => (
              <section key={idx} className="uc-section-card">
                <h3>
                  <span className="uc-sec-index">{String(idx + 1).padStart(2, '0')}</span>
                  {sec.heading}
                </h3>
                <div className="uc-sec-body">
                  {String(sec.body || '').split('\n').map((para, pIdx) => (
                    <p key={pIdx}>{para}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <div className="uc-action-pair">
            <div className="uc-practice-card">
              <div className="uc-card-kicker is-emerald">
                <span>⚡</span>
                {practiceTitle}
              </div>
              <p>{activeLesson.practice30s || activeLesson.practice}</p>
              <button
                type="button"
                className={`uc-check-btn ${isDone ? 'is-done' : ''}`}
                onClick={() => handleMarkPractice(activeLesson)}
              >
                <span>✓</span>
                {isDone
                  ? `本课已完成打卡${sequentialLock ? '（已解锁下一课）' : ''}`
                  : `我已上手做完，完成本课打卡${sequentialLock ? '并解锁下一课' : ''}`}
              </button>
            </div>

            <div className="uc-takeaways-card">
              <div className="uc-card-kicker is-amber">
                <span>✦</span>
                记住这 3 句话
              </div>
              <ol className="uc-takeaways-list">
                {(activeLesson.takeaways || []).map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ol>
            </div>
          </div>

          {activeLesson.quiz && (
            <div className="uc-quiz-card">
              <div className="uc-card-kicker is-accent">
                <span>◎</span>
                本课即时自测（答对自动完成打卡 {expLabel}）
              </div>
              <p className="uc-quiz-question">{quizQuestion}</p>
              <div className="uc-quiz-options">
                {activeLesson.quiz.options.map((opt, idx) => {
                  const isSelected = quizChosen === idx;
                  const isRight = idx === activeLesson.quiz.answer;
                  const showResult = quizChosen !== undefined;
                  let cls = 'uc-quiz-opt';
                  if (showResult && isRight) cls += ' is-correct';
                  else if (isSelected && !isRight) cls += ' is-wrong';
                  return (
                    <button
                      key={idx}
                      type="button"
                      className={cls}
                      onClick={() => handleSelectQuiz(activeLesson, idx)}
                    >
                      <span className="uc-opt-letter">{String.fromCharCode(65 + idx)}</span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
              {quizChosen !== undefined && (
                <div className={`uc-quiz-feedback ${quizChosen === activeLesson.quiz.answer ? 'is-ok' : 'is-err'}`}>
                  <strong>{quizChosen === activeLesson.quiz.answer ? '判断正确：' : '再想一想：'}</strong>
                  {activeLesson.quiz.explanation || (quizChosen === activeLesson.quiz.answer ? '你已经掌握这节课的核心直觉了。' : '可以回看上面三节比喻再试一次。')}
                </div>
              )}
            </div>
          )}
        </article>
      </div>
    </div>
  );
}
