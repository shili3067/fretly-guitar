// 新解锁的练习带 NEW 标记，解锁之后打卡满 3 天就摘掉（纯函数，方便测试）。
// log: { 练习键: 解锁那天 'YYYY-MM-DD' }；值是空串表示老内容，从不显示 NEW。
export const NEW_CHECK_INS = 3;

/** 第一次运行时给已经开放的练习建档。老内容记空串；后加的一批（fresh）对练过琴的人算新内容。 */
export function seedUnlocks(items, today, practiced) {
  return Object.fromEntries(items.filter(item => item.open).map(item => [item.key, item.fresh && practiced ? today : '']));
}

/** 记下今天刚开放的练习。有改动返回 true。 */
export function noteUnlock(log, key, open, today) {
  if (!open || key in log) return false;
  log[key] = today;
  return true;
}

export function isNew(log, key, checkIns) {
  const since = log[key];
  if (!since) return false;
  return Object.keys(checkIns).filter(day => checkIns[day] && day >= since).length < NEW_CHECK_INS;
}
