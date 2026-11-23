import { lazy, Suspense, useRef, useState } from 'react';
import { PERFUMERY_LESSONS, PERFUMERY_STAGES } from '../../perfumery/perfumery-courses.js';

const CourseFilm = lazy(() => import('./PerfumeryFilm.jsx'));
const progressKey = 'perfumery_course_progress';
const pages = ['讲解', '练习', '自测'];

function readProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(progressKey));
    return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
  }
  catch { return {}; }
}

export function PerfumeryCourse({ completed, onComplete, onLoadFormula }) {
  const [progress, setProgress] = useState(readProgress);
  const [lessonId, setLessonId] = useState(() => {
    const previous = progress.lastLesson;
    return PERFUMERY_LESSONS.find(item => item.id === previous)?.id ??
      (PERFUMERY_LESSONS.find(item => !completed.includes(item.id)) ?? PERFUMERY_LESSONS[0]).id;
  });
  const [error, setError] = useState('');
  const article = useRef(null);
  const position = PERFUMERY_LESSONS.findIndex(item => item.id === lessonId);
  const lesson = PERFUMERY_LESSONS[position];
  const stage = PERFUMERY_STAGES.find(item => item.chapters.some(chapter => chapter.lessons.includes(lesson)));
  const draft = progress.lessons?.[lesson.id] ?? {};
  const page = pages[draft.page] ? draft.page : 0;
  const correct = draft.answer === lesson.quiz.answer;
  const done = completed.includes(lesson.id);

  function save(next) {
    try {
      localStorage.setItem(progressKey, JSON.stringify(next));
      setProgress(next);
      setError('');
    } catch {
      setError('课程进度保存失败，请检查存储空间。');
    }
  }

  function change(change) {
    save({ lastLesson: lesson.id, lessons: { ...progress.lessons, [lesson.id]: { ...draft, ...change } } });
  }

  function select(item, focus = false) {
    setLessonId(item.id);
    save({ ...progress, lastLesson: item.id });
    if (focus) focusArticle();
  }

  function focusArticle() {
    const panel = article.current;
    const workspace = panel?.closest('.ps-main-body');
    if (!workspace) return;
    panel.focus({ preventScroll: true });
    workspace.scrollBy({ top: panel.getBoundingClientRect().top - workspace.getBoundingClientRect().top - 4 });
  }

  function turn(next) {
    change({ page: next });
    focusArticle();
  }

  function complete() {
    if (done || !correct || !draft.practiced || !draft.note?.trim()) return;
    try {
      onComplete(lesson, Number(draft.minutes) || 0, draft.note.trim());
      setError('');
    } catch {
      setError('课程进度保存失败，请检查存储空间。');
    }
  }

  return <div className="ps-course">
    <header className="ps-course-heading">
      <div><h2>香水课程</h2><p>{PERFUMERY_LESSONS.filter(item => completed.includes(item.id)).length} / {PERFUMERY_LESSONS.length} 节完成</p></div>
      <div className="ps-course-stages" role="group" aria-label="课程阶段">
        {PERFUMERY_STAGES.map(item => {
          const lessons = item.chapters.flatMap(chapter => chapter.lessons);
          const count = lessons.filter(entry => completed.includes(entry.id)).length;
          return <button type="button" key={item.id} aria-pressed={stage === item}
            onClick={() => { if (stage !== item) select(lessons.find(entry => !completed.includes(entry.id)) || lessons[0]); }}>
            {item.title} <small>{count}/{lessons.length}</small>
          </button>;
        })}
      </div>
    </header>
    <div className="ps-course-layout">
      <nav aria-label="课程章节" className="ps-course-outline">
        {stage.chapters.map(chapter => {
          const active = chapter.lessons.includes(lesson);
          const id = 'ps-chapter-' + chapter.lessons[0].id;
          return <div key={id}>
            <button type="button" aria-expanded={active} aria-controls={id}
              onClick={() => { if (!active) select(chapter.lessons.find(item => !completed.includes(item.id)) || chapter.lessons[0]); }}>
              {chapter.title} <small>{chapter.lessons.filter(item => completed.includes(item.id)).length}/{chapter.lessons.length}</small>
            </button>
            <div className="ps-course-list" id={id} hidden={!active}>
              {chapter.lessons.map(item => <button type="button" key={item.id} aria-current={lesson === item ? 'step' : undefined}
                onClick={() => select(item, true)}>{item.title}{completed.includes(item.id) && <small>已完成</small>}</button>)}
            </div>
          </div>;
        })}
      </nav>
      <article className="ps-course-article" tabIndex={-1} ref={article} aria-label={lesson.title}>
        <div className="ps-course-title"><h3>{lesson.title}</h3><small>约 {lesson.minutes} 分钟{done && ' · 已完成'}</small></div>
        <nav className="ps-course-pages" aria-label="本课步骤">
          {pages.map((label, index) => <button key={label} type="button" aria-current={page === index ? 'step' : undefined} onClick={() => turn(index)}>{label}</button>)}
        </nav>
        {page === 0 && <>
          <Suspense fallback={<p role="status">正在加载讲解…</p>}><CourseFilm key={lesson.id} lesson={lesson} /></Suspense>
          <details className="ps-course-reading"><summary>讲解文字</summary><p>{lesson.hook}</p><p>{lesson.analogy}</p>
            <ol>{lesson.explain.map(point => <li key={point}>{point}</li>)}</ol>
          </details>
          {lesson.sources.length > 0 && <details className="ps-course-reading"><summary>本课资料</summary><ul>
            {lesson.sources.map(([title, url]) => <li key={url}><a href={url} target="_blank" rel="noreferrer">{title}</a></li>)}
          </ul></details>}
        </>}
        {page === 1 && <div className="ps-course-task">
          <p>{lesson.practice}</p><p><strong>达标条件</strong> {lesson.criteria}</p>
          {lesson.formula && <button type="button" onClick={() => onLoadFormula(lesson.formula, lesson.title)}>在调香台打开练习配方</button>}
          <label>练习记录<textarea rows={4} maxLength={1000} value={draft.note ?? ''} onChange={event => change({ note: event.target.value })} /></label>
          {!done && <label className="ps-course-minutes">实际练习分钟（可选）
            <input type="number" min={1} max={1440} step={1} value={draft.minutes ?? ''} onChange={event => {
              const value = event.target.valueAsNumber;
              change({ minutes: Number.isFinite(value) ? Math.min(1440, Math.max(1, Math.round(value))) : '' });
            }} />
          </label>}
          <label><input type="checkbox" checked={Boolean(draft.practiced)} onChange={event => change({ practiced: event.target.checked })} /> 我已完成练习并自查</label>
        </div>}
        {page === 2 && <div className="ps-course-task">
          <p>{lesson.quiz.q}</p>
          {lesson.quiz.options.map((option, index) => <button key={option} type="button" aria-pressed={draft.answer === index}
            disabled={correct} onClick={() => change({ answer: index })}>{option}</button>)}
          {draft.answer !== undefined && <p role="status">{correct ? '回答正确。' : '再试一次。可以先回看讲解。'}</p>}
          <button type="button" disabled={done || !correct || !draft.practiced || !draft.note?.trim()} onClick={complete}>{done ? '已完成' : '完成本课'}</button>
          {!done && <small>留下练习记录、完成自查并答对自测后，即可完成本课。</small>}
        </div>}
        {error && <p role="alert">{error}</p>}
        <footer className="ps-course-footer">
          <button type="button" disabled={position === 0} onClick={() => select(PERFUMERY_LESSONS[position - 1], true)}>上一课</button>
          <button type="button" disabled={position === PERFUMERY_LESSONS.length - 1} onClick={() => select(PERFUMERY_LESSONS[position + 1], true)}>下一课</button>
        </footer>
      </article>
    </div>
  </div>;
}
