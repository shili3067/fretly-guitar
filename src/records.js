export const dayKey = (date = new Date()) => date.toLocaleDateString('sv-SE');

export const sumDay = entries => Object.values(entries ?? {}).reduce((sum, value) => sum + value, 0);

export function timeLabel(ms, round = Math.floor) {
  const seconds = round(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const rest = String(seconds % 60).padStart(2, '0');
  if (minutes >= 60) return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}:${rest}`;
  return `${String(minutes).padStart(2, '0')}:${rest}`;
}

/** 给人看的时长：12 分钟 / 3.5 小时 */
export function humanDuration(ms) {
  const minutes = Math.floor(ms / 60_000);
  if (minutes < 60) return `${minutes} 分钟`;
  const hours = minutes / 60;
  return `${hours >= 10 ? Math.round(hours) : hours.toFixed(1)} 小时`;
}

export function fillProgress(id, fillId, elapsed, goal) {
  const percent = goal > 0 ? Math.min(100, elapsed / goal * 100) : 0;
  document.getElementById(id).setAttribute('aria-valuenow', String(Math.floor(percent)));
  document.getElementById(fillId).style.width = percent + '%';
}

export function showRecords({ daily, checkIns, goal, titles, streakDays = 0, celebrated = false }) {
  const $ = id => document.getElementById(id);
  const today = dayKey();
  const todayTime = sumDay(daily[today]);
  $('recordLabel').textContent = celebrated ? today : '练习日历';
  $('recordTitle').textContent = celebrated ? '今日打卡完成' : '个人记录';
  $('recordToday').textContent = humanDuration(todayTime);
  $('recordTotal').textContent = humanDuration(Object.values(daily).reduce((sum, day) => sum + sumDay(day), 0));
  $('recordDays').textContent = `${Object.keys(checkIns).length} 天` + (streakDays ? ` · 连续 ${streakDays}` : '');
  $('goalText').textContent = todayTime >= goal ? '今日目标已完成' : `今日目标 · ${Math.floor(todayTime / 60_000)} / ${goal / 60_000} 分钟`;
  fillProgress('dailyRibbon', 'dailyFill', todayTime, goal);
  const grid = $('calendar');
  const start = new Date();
  start.setDate(start.getDate() - (start.getDay() + 6) % 7 - 17 * 7);
  const cells = [];
  const months = [];
  function select(key, button) {
    grid.querySelector('[aria-pressed="true"]')?.setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-pressed', 'true');
    const duration = sumDay(daily[key]);
    $('dayDetail').textContent = `${key} · ${humanDuration(duration)}${checkIns[key] ? ' · 已打卡' : ''}`;
    $('breakdownTitle').textContent = `${key === today ? '今日' : key}分项时长`;
    const entries = Object.entries(daily[key] ?? {}).filter(([slot]) => titles[slot]);
    $('breakdown').replaceChildren(...(entries.length ? entries : [[null, 0]]).map(([slot, ms]) => {
      const item = document.createElement('li');
      item.textContent = slot === null ? '当天没有练习记录' : `${titles[slot]} · ${timeLabel(ms)}`;
      return item;
    }));
  }
  for (let i = 0; i < 18 * 7; i++) {
    const date = new Date(start);
    date.setDate(start.getDate() + i);
    if (i % 7 === 0) months.push(date.getDate() <= 7 || i === 0 ? `${date.getMonth() + 1}月` : '');
    const key = dayKey(date);
    const cell = document.createElement('button');
    const duration = sumDay(daily[key]);
    cell.type = 'button';
    cell.dataset.tone = String(duration === 0 ? 0 : duration >= goal ? 4 : Math.ceil(duration / goal * 3));
    cell.dataset.day = key;
    cell.disabled = key > today;
    cell.title = `${key} · ${humanDuration(duration)}`;
    cell.setAttribute('aria-label', cell.title);
    cell.setAttribute('aria-pressed', 'false');
    cell.onclick = () => select(key, cell);
    cells.push(cell);
  }
  grid.replaceChildren(...cells);
  $('calendarMonths').replaceChildren(...months.map(text => Object.assign(document.createElement('span'), { textContent: text })));
  select(today, cells.find(cell => cell.dataset.day === today));
  if (!$('records').open) $('records').showModal();
}
