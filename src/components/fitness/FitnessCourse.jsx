import React, { useLayoutEffect, useRef, useState } from 'react';
import { FITNESS_CHAPTERS, FITNESS_LESSONS, FITNESS_STAGES, FITNESS_COURSE_SOURCES } from '../../fitness/fitness-courses.js';
import { FitnessCurriculum } from './FitnessCurriculum.jsx';
import { ANATOMY_CHAPTERS, ANATOMY_LESSONS, ANATOMY_STAGES } from '../../fitness/anatomy-courses.js';
import { AnatomyLessonDiagram } from './AnatomyLessonDiagrams.jsx';
import './fitness-course.css';

const trackLabels = { anatomy: '人体与训练', fitness: '分级训练', reference: '专题阅读' };
const draftKey = 'fitness_lesson_practice';
const tracks = {
  anatomy: { stages: ANATOMY_STAGES, chapters: ANATOMY_CHAPTERS, lessons: ANATOMY_LESSONS },
  fitness: { stages: FITNESS_STAGES, chapters: FITNESS_CHAPTERS, lessons: FITNESS_LESSONS },
};
function readDrafts() {
  try { return JSON.parse(localStorage.getItem(draftKey)) || {}; }
  catch { return {}; }
}

export function FitnessCourse({ completedModuleIds, onCompleteModule, onGainExp }) {
  const [track, setTrack] = useState('anatomy');
  const [selection, setSelection] = useState({});
  const [opened, setOpened] = useState({});
  const [referenceMenu, setReferenceMenu] = useState(null);
  const [drafts, setDrafts] = useState(readDrafts);
  const [error, setError] = useState('');
  const article = useRef(null);
  const panel = useRef(null);
  const { lessons, stages, chapters: allChapters } = tracks[track] ?? tracks.fitness;
  const lesson = lessons.find(item => item.id === selection[track]) ??
    lessons.find(item => !completedModuleIds.includes(item.id)) ?? lessons[0];
  const lessonId = lesson.id;
  const draft = drafts[lessonId] || {};
  const passed = draft.answer === lesson.quiz.answer;
  const done = completedModuleIds.includes(lessonId);
  const position = lessons.indexOf(lesson);

  function updateDraft(change) {
    const next = { ...drafts, [lessonId]: { ...draft, ...change } };
    try {
      localStorage.setItem(draftKey, JSON.stringify(next));
      setDrafts(next);
      setError('');
    } catch { setError('练习进度保存失败，请检查可用存储空间后重试。'); }
  }
  useLayoutEffect(() => {
    if (panel.current) panel.current.scrollTop = 0;
  }, [lessonId, track]);

  function selectLesson(item, focus = false) {
    setSelection(current => ({ ...current, [track]: item.id }));
    const group = allChapters.find(chapter => chapter.lessonIds.includes(item.id));
    setOpened(current => ({ ...current, [group.id]: true }));
    setError('');
    if (panel.current) panel.current.scrollTop = 0;
    if (focus) article.current?.focus({ preventScroll: true });
  }
  function complete() {
    if (done || !passed || !draft.practiced) return;
    if (onCompleteModule(lessonId)) onGainExp?.(50, `完成课程「${lesson.title}」`);
  }

  return <div className="fit-course">
    <aside className="fit-course-sidebar">
      <h2>课程目录</h2>
      <nav className="fit-course-outline" aria-label="课程目录">
        {Object.entries(trackLabels).map(([id, label]) => {
          const active = track === id;
          const catalogue = tracks[id];
          const count = catalogue?.lessons.filter(item => completedModuleIds.includes(item.id)).length;
          return <div className="fit-course-track" key={id}>
            <button type="button" className="fit-course-track-button" aria-expanded={active} aria-controls={`fit-track-${id}`}
              onClick={() => { setTrack(id); setError(''); }}>
              <span><i aria-hidden="true">›</i>{label}</span>{catalogue && <small>{count}/{catalogue.lessons.length}</small>}
            </button>
            <div id={`fit-track-${id}`} hidden={!active} ref={id === 'reference' ? setReferenceMenu : undefined}>
              {active && catalogue?.stages.map(stage => <div className="fit-course-stage" key={stage.id}>
                <h3>{stage.title}</h3>
                {catalogue.chapters.filter(group => group.stage === stage.id).map(group => {
                  const groupLessons = catalogue.lessons.filter(item => group.lessonIds.includes(item.id));
                  const count = groupLessons.filter(item => completedModuleIds.includes(item.id)).length;
                  const expanded = opened[group.id] ?? group.lessonIds.includes(lessonId);
                  return <div className="fit-course-chapter" key={group.id}>
                    <button type="button" aria-expanded={expanded} aria-controls={`fit-chapter-${group.id}`}
                      onClick={() => setOpened(current => ({ ...current, [group.id]: !expanded }))}>
                      <span><i aria-hidden="true">›</i>{group.title}</span><small>{count}/{groupLessons.length}</small>
                    </button>
                    <div className="fit-course-chapter-lessons" id={`fit-chapter-${group.id}`} hidden={!expanded}>
                      {groupLessons.map(item => <button key={item.id} type="button" aria-current={lessonId === item.id ? 'step' : undefined}
                        onClick={() => selectLesson(item)}>
                        <span>{catalogue.lessons.indexOf(item) + 1}. {item.title}</span>
                        {completedModuleIds.includes(item.id) && <small aria-label="已完成">✓</small>}
                      </button>)}
                    </div>
                  </div>;
                })}
              </div>)}
            </div>
          </div>;
        })}
      </nav>
    </aside>
    {track === 'reference' ? <FitnessCurriculum menuHost={referenceMenu} completedModuleIds={completedModuleIds}
      onCompleteModule={onCompleteModule} onGainExp={onGainExp} /> :
      <div className="fit-course-reader" ref={panel} tabIndex={0} role="region" aria-label="课文">
        <article className="fit-course-lesson" ref={article} tabIndex={-1} aria-label={lesson.title}>
          <h2>{lesson.title}</h2><p className="fit-course-concept">{lesson.concept}</p>
          <section><h3>理解原理</h3>{lesson.points ? lesson.points.map(([title, copy]) => <div key={title}>
            <h4>{title}</h4><p>{copy}</p>
          </div>) : <p>{lesson.detail}</p>}</section>
          {lesson.diagrams?.map(diagram => <AnatomyLessonDiagram key={lessonId + diagram} type={diagram} />)}
          {lesson.example && <section key={lessonId} className="fit-worked-example">
            <h3>{lesson.example.title}</h3>
            <p>{lesson.example.situation}</p>
            <ol>{lesson.example.steps.map(step => <li key={step}>{step}</li>)}</ol>
            <h4>换个条件，自己试一遍</h4>
            <p>{lesson.example.challenge}</p>
            <details><summary>查看参考解法</summary><p>{lesson.example.solution}</p></details>
          </section>}
          <section><h3>试一试</h3><p>{lesson.practice}</p><p className="fit-course-standard"><strong>本课达标条件</strong>{lesson.criteria}</p>{lesson.mistake && <p><strong>常见错误</strong> · {lesson.mistake}</p>}
            <label className="fit-course-note">练习记录<textarea rows="3" placeholder="记录动作版本、完成情况，或一个需要调整的地方" value={draft.note || ''} onChange={event => updateDraft({ note: event.target.value })} /></label>
            <label className="fit-course-check"><input type="checkbox" checked={Boolean(draft.practiced)} onChange={event => updateDraft({ practiced: event.target.checked })} />我已完成任务，并按达标条件自查</label>
          </section>
          <section><h3>理解自测</h3><p>{lesson.quiz.q}</p><div className="quiz-options-list">{lesson.quiz.options.map((option, index) => <button key={option} className={`quiz-opt-btn ${draft.answer === index ? (passed ? 'opt-correct' : 'opt-wrong') : ''}`} aria-pressed={draft.answer === index} disabled={draft.answer !== undefined} onClick={() => updateDraft({ answer: index })}>{String.fromCharCode(65 + index)}. {option}</button>)}</div>
            {draft.answer !== undefined && <div className="quiz-explanation-box" role="status"><p>{passed ? '回答正确。' : '再想一想。'}{lesson.quiz.explanation}</p>{!passed && <button className="btn btn-outline-light" onClick={() => updateDraft({ answer: undefined })}>重新作答</button>}</div>}
          </section>
          {error && <p role="alert">{error}</p>}
          <div className="fit-course-footer"><button className="btn btn-warning" disabled={done || !passed || !draft.practiced} onClick={complete}>{done ? '本课已完成' : '完成本课 · +50 EXP'}</button><p>完成练习自查并答对自测后，可记录本课完成。</p></div>
          {lesson.sources && <details className="fit-course-sources"><summary>本课资料</summary><ul>
            {lesson.sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.title}</a></li>)}
          </ul></details>}
          <div className="fit-course-pagination"><button disabled={position === 0} onClick={() => selectLesson(lessons[position - 1], true)}>上一课</button><button disabled={position === lessons.length - 1} onClick={() => selectLesson(lessons[position + 1], true)}>下一课</button></div>
          {track === 'fitness' && <details className="fit-course-sources"><summary>课程参考与动作图示</summary><ul>{FITNESS_COURSE_SOURCES.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.title}</a></li>)}</ul></details>}
        </article>
      </div>}
  </div>;
}
