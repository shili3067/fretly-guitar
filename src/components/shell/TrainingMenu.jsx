import { Icon } from '../Icon.jsx';
import { actions, useUi } from '../ui-store.js';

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

export function TrainingMenu() {
  return (
    <aside className="workspace-menu">
      <div id="skillStrip" className="skill-strip" aria-label="技能等级" />
      <TodayCard />
      <div className="menu-heading study-menu-heading">
        <h2>必修课</h2>
        <output id="studyTotal" />
      </div>
      <nav id="studyMenu" aria-label="必修课程" />
    </aside>
  );
}
