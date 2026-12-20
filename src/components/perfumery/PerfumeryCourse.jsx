import React, { useMemo } from 'react';
import { PERFUMERY_STAGES } from '../../perfumery/perfumery-courses.js';
import { RAW_INGREDIENTS } from '../../perfumery/perfumery-data.js';
import { UnifiedCourseShell } from '../common/UnifiedCourseShell.jsx';

const ingredientById = new Map(RAW_INGREDIENTS.map(item => [item.id, item]));

export function PerfumeryCourse({ completed = [], onComplete, onLoadFormula }) {
  const tracks = useMemo(
    () =>
      PERFUMERY_STAGES.map(stage => ({
        id: stage.id,
        tabLabel: stage.title,
        title: stage.title,
        modules: stage.chapters.map(ch => ({
          id: ch.id,
          num: ch.num,
          duration: ch.duration,
          title: ch.title,
        })),
        lessons: stage.chapters.flatMap(ch => ch.lessons),
      })),
    [],
  );

  function handleCompleteLesson(lesson, source) {
    if (completed.includes(lesson.id)) return;
    const note = source === 'quiz'
      ? `自测通过：${lesson.title}`
      : `完成生活实操：${lesson.title}`;
    onComplete?.(lesson, lesson.minutes || 8, note);
  }

  function renderLessonExtra(lesson) {
    const hasFormula = Boolean(lesson.formula && Object.keys(lesson.formula).length > 0);
    const hasSources = Boolean(lesson.sources?.length > 0);
    if (!hasFormula && !hasSources) return null;

    return (
      <>
        {hasFormula && (
          <div className="uc-extra-card">
            <div className="uc-extra-meta">
              <div className="uc-extra-title">本课对应调香台练习配方</div>
              <div className="uc-chip-row">
                {Object.entries(lesson.formula).map(([ingId, drops]) => {
                  const ing = ingredientById.get(ingId);
                  return (
                    <span key={ingId} className="uc-chip">
                      {ing ? ing.name : ingId} · {drops} 滴
                    </span>
                  );
                })}
              </div>
            </div>
            <button
              type="button"
              className="uc-extra-btn"
              onClick={() => onLoadFormula?.(lesson.formula, lesson.title)}
            >
              在调香台打开练习配方
            </button>
          </div>
        )}

        {hasSources && (
          <details className="uc-sources-box">
            <summary>本课史料与科学出处（点击展开）</summary>
            <ul>
              {lesson.sources.map(([title, url]) => (
                <li key={url}>
                  <a href={url} target="_blank" rel="noreferrer">{title}</a>
                </li>
              ))}
            </ul>
          </details>
        )}
      </>
    );
  }

  return (
    <UnifiedCourseShell
      tracks={tracks}
      initialTrackId="start"
      completedIds={completed}
      sequentialLock={false}
      theme="perfumery"
      expLabel="+50 EXP"
      practiceTitle="今天的嗅觉动手练习"
      onCompleteLesson={handleCompleteLesson}
      renderLessonExtra={renderLessonExtra}
      storageKey="perfumery_course_progress"
    />
  );
}
