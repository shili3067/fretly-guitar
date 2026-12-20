import { useState } from 'react';
import { CHORD_DEGREE_LESSONS, CHORD_DEGREE_STAGES } from '../../guitar/chord-degree-courses.js';
import { humanDuration } from '../../records.js';
import { CHORD_COMPLETED_KEY, CHORD_STUDY_MS_KEY, ChordDegreeCourse } from '../guitar/ChordDegreeCourse.jsx';
import { Icon } from '../Icon.jsx';
import { actions, useUi } from '../ui-store.js';

function readChordSummary() {
  try {
    const completed = JSON.parse(localStorage.getItem(CHORD_COMPLETED_KEY));
    const ms = Number(localStorage.getItem(CHORD_STUDY_MS_KEY)) || 0;
    return {
      completed: Array.isArray(completed) ? completed : [],
      ms,
    };
  } catch {
    return { completed: [], ms: 0 };
  }
}

function SlotRow({ row }) {
  return (
    <button className={`slot-row ${row.finished ? 'slot-done' : ''} ${row.focus ? 'slot-focus' : ''}`} title={row.tip} aria-current={row.current ? 'step' : undefined} disabled={!row.open} onClick={() => actions.openSlot(row.index)}>
      <span className="slot-icon"><Icon name={row.icon} size={18} /></span>
      <span className="slot-name">{row.title}{row.focus && <Icon name="target" size={13} cls="focus-mark" />}</span>
      <span className="slot-meta">{row.lock ? <Icon name="lock" size={14} /> : row.finished ? <Icon name="check" size={15} /> : row.meta}</span>
      <i className="slot-bar" style={{ width: `${row.ratio * 100}%` }} />
    </button>
  );
}

function TodayCard() {
  const day = useUi('day');
  const quests = useUi('quests');
  if (!day) return <section className="today-card" />;
  return (
    <section className="today-card" aria-labelledby="dayTitle">
      <div className="today-head">
        <h1 id="dayTitle">{day.title}</h1>
        <span id="streakText" className={`streak${day.checkedIn ? ' lit' : ''}`} title={day.streakTitle}><Icon name="flame" size={15} />{day.streak}</span>
        <select id="budget" aria-label="今天练习时长" value={day.budget} onChange={event => actions.budget(Number(event.target.value))}>
          {day.budgets.map(value => <option key={value} value={value}>{value} 分钟</option>)}
        </select>
      </div>
      <div className="day-progress">
        <div id="dayRibbon" className="progress ribbon" role="progressbar" aria-label="今日进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.floor(day.percent)}>
          <div id="dayFill" className="progress-bar" style={{ width: `${day.percent}%` }} />
        </div>
        <span id="dayNote" title={day.noteTitle}>{day.note}</span>
      </div>
      <nav id="lessons" aria-label="今日课表">{day.rows.map(row => <SlotRow key={row.index} row={row} />)}</nav>
      <button id="startToday" className="btn btn-warning w-100" disabled={day.startDisabled} onClick={actions.startToday}><Icon name="play" size={14} /> {day.startLabel}</button>
      <div id="quests" className="quests" aria-label="每日任务">
        {quests?.map(quest => (
          <div key={quest.id} className={`quest ${quest.done ? 'done' : ''}`} title={quest.title}><Icon name={quest.done ? 'check' : 'star'} size={14} /><span>{quest.text}</span></div>
        ))}
      </div>
    </section>
  );
}

function ChordDegreeSidebar({ onOpenLesson, summary }) {
  const { completed, ms } = summary;
  return (
    <>
      <div className="menu-heading study-menu-heading">
        <h2>和弦级数课</h2>
        <output title={`已学 ${humanDuration(ms)}`}>
          {completed.length}/{CHORD_DEGREE_LESSONS.length} · {humanDuration(ms)}
        </output>
      </div>
      <nav id="chordStudyMenu" className="chord-study-menu" aria-label="和弦级数课程">
        {CHORD_DEGREE_STAGES.map((stage, idx) => {
          const done = stage.lessons.filter(l => completed.includes(l.id)).length;
          return (
            <details key={stage.id} open={idx === 0}>
              <summary title={stage.title}>
                <span className="chord-menu-summary-text">{stage.tabLabel}</span>
                <small>{done}/{stage.lessons.length}</small>
              </summary>
              <div className="course-links">
                {stage.lessons.map(lesson => {
                  const passed = completed.includes(lesson.id);
                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      className="btn chord-menu-btn"
                      title={lesson.title}
                      onClick={() => onOpenLesson(lesson.id)}
                    >
                      <span className="chord-menu-title">
                        <b className="lesson-no">{String(lesson.lessonNum).padStart(2, '0')}</b>
                        {lesson.title}
                      </span>
                      <small>{passed ? '✓' : `${lesson.minutes}m`}</small>
                    </button>
                  );
                })}
              </div>
            </details>
          );
        })}
      </nav>
    </>
  );
}

export function TrainingMenu() {
  const [openLessonId, setOpenLessonId] = useState(null);
  const [summary, setSummary] = useState(readChordSummary);

  return (
    <>
      <aside className="workspace-menu">
        <div id="skillStrip" className="skill-strip" aria-label="技能等级" />
        <TodayCard />
        <ChordDegreeSidebar
          summary={summary}
          onOpenLesson={id => setOpenLessonId(id)}
        />
        <div className="menu-heading study-menu-heading">
          <h2>必修课</h2>
          <output id="studyTotal" />
        </div>
        <nav id="studyMenu" aria-label="必修课程" />
      </aside>
      <ChordDegreeCourse
        open={Boolean(openLessonId)}
        initialLessonId={openLessonId}
        onClose={() => {
          setOpenLessonId(null);
          setSummary(readChordSummary());
        }}
        onProgressChange={() => setSummary(readChordSummary())}
      />
    </>
  );
}
