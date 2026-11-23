import { useState } from 'react';
import { dayKey, humanDuration } from './records.js';

const daysInYear = 365;

export function SkillCalendar({ topics, activity, today, streak = 0 }) {
  const [selected, setSelected] = useState(null);
  const firstDay = new Date(today);
  firstDay.setHours(12, 0, 0, 0);
  firstDay.setDate(firstDay.getDate() - daysInYear + 1);
  const leadingDays = (firstDay.getDay() + 6) % 7;
  const weeks = Math.ceil((leadingDays + daysInYear) / 7);
  const days = Array.from({ length: daysInYear }, (_, index) => {
    const date = new Date(firstDay);
    date.setDate(firstDay.getDate() + index);
    return { key: dayKey(date), label: date.toLocaleDateString('zh-CN'), date };
  });
  const months = days.flatMap((day, index) => day.date.getDate() === 1
    ? [{ label: `${day.date.getMonth() + 1}月`, column: Math.floor((leadingDays + index) / 7) + 1 }]
    : []);
  const counts = days.filter(day => Object.values(activity[day.key] ?? {}).some(ms => ms > 0)).length;
  const todayKey = dayKey(new Date(today));
  const selection = selected ?? (activity[todayKey] ? todayKey : null);
  const detail = days.find(day => day.key === selection);
  const describe = key => topics.filter(topic => activity[key]?.[topic.id] > 0)
    .map(topic => `${topic.name} ${humanDuration(activity[key][topic.id])}`).join(' · ');

  return (
    <section className="th-calendar" aria-label="学习打卡">
      <div className="th-calendar-heading">
        <div className="th-calendar-stat-group">
          <strong>{counts} 天打卡</strong>
          <span className="th-calendar-streak">{streak > 0 ? `连续打卡 ${streak} 天` : '连续打卡 0 天'}</span>
          <small>过去一年记录</small>
        </div>
        <div className="th-calendar-legend">{topics.map(topic => (
          <span key={topic.id}><i style={{ background: topic.color }} />{topic.name}</span>
        ))}</div>
      </div>
      <div className="th-calendar-scroll">
        <div className="th-calendar-year" style={{ '--weeks': weeks }}>
          <div className="th-calendar-months" aria-hidden="true">{months.map(month => (
            <span key={month.column} style={{ gridColumn: month.column }}>{month.label}</span>
          ))}</div>
          <div className="th-calendar-grid">
            {Array.from({ length: leadingDays }, (_, i) => <span key={i} />)}
            {days.map(day => {
              const active = topics.filter(topic => activity[day.key]?.[topic.id] > 0);
              const stops = active.map((topic, index) =>
                `${topic.color} ${index / active.length * 100}% ${(index + 1) / active.length * 100}%`);
              const background = active.length > 1 ? `conic-gradient(${stops.join(', ')})` : active[0]?.color;
              const label = `${day.label} · ${describe(day.key) || '未打卡'}`;
              return <button type="button" className="th-calendar-day" key={day.key} title={label}
                aria-label={label} aria-current={day.key === todayKey ? 'date' : undefined}
                aria-pressed={selection === day.key} style={{ background }}
                onClick={() => setSelected(day.key)} />;
            })}
          </div>
        </div>
      </div>
      {detail && <p className="th-calendar-detail">{detail.label} · {describe(detail.key) || '未打卡'}</p>}
    </section>
  );
}
