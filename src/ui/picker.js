// 练习选择器：按难度排序、分档（入门 / 进阶 / 高手），每项显示最好速度和对应的等级考核。
import { LEVEL_GATES, TRACKS } from '../progress/tracks.js';
import { studyLessons } from '../study-courses.js';
import { icon } from './icons.js';

const TRACK = Object.fromEntries(TRACKS.map(track => [track.id, track]));

/** 练习项 ID → 第一次在哪条线、哪一级的考核里出现 */
export const GATE_OF = {};
for (const [track, rows] of Object.entries(LEVEL_GATES)) {
  rows.forEach((row, i) => row.forEach(req => {
    if (req.type === 'bpm' && !GATE_OF[req.item]) GATE_OF[req.item] = { track, level: i + 2, bpm: req.bpm };
  }));
}

const courseRank = id => {
  const i = studyLessons.findIndex(lesson => lesson.id === id);
  return i < 0 ? 0 : (i + 1) * 10;
};

/** 难度分：出现在等级考核里的按考核等级排（每级 40 分）；其余按解锁要求（累计分钟、前置课） */
export function difficulty(info = {}, gate) {
  return gate ? (gate.level - 2) * 40 : Math.max(info.minutes ?? 0, courseRank(info.course));
}

export const TIERS = [['入门', 60], ['进阶', 160], ['高手', Infinity]];
const tierOf = score => TIERS.find(([, limit]) => score < limit)[0];

/**
 * @param {HTMLElement} root
 * @param {{key:any,name:string,open:boolean,note?:string,record?:number,gate?:object,info?:object,selected?:boolean,group?:string}[]} items
 * @param {{onPick:(key:any)=>void,onLocked?:(note:string)=>void,sort?:boolean,lockedShown?:number}} options
 */
export function renderPicker(root, items, { onPick, onLocked, sort = true, lockedShown = 2 }) {
  const ranked = items.map((item, order) => ({ ...item, order, score: difficulty(item.info, item.gate) }));
  if (sort) ranked.sort((a, b) => a.score - b.score || a.order - b.order);
  const lockedKeys = ranked.filter(item => !item.open).map(item => item.key);
  const expanded = root.dataset.expanded === '1';
  const hiddenLocked = expanded ? new Set() : new Set(lockedKeys.slice(lockedShown));
  const groups = new Map();
  for (const item of ranked) {
    const name = item.group ?? tierOf(item.score);
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name).push(item);
  }
  const order = [...TIERS.map(([name]) => name), ...[...groups.keys()].filter(name => !TIERS.some(([tier]) => tier === name))];
  root.replaceChildren(...order.filter(name => groups.get(name)?.some(item => !hiddenLocked.has(item.key))).map(name => {
    const group = document.createElement('div');
    group.className = 'pick-group';
    const title = document.createElement('h4');
    title.textContent = name;
    const chips = document.createElement('div');
    chips.className = 'pick-chips';
    for (const item of groups.get(name)) {
      if (hiddenLocked.has(item.key)) continue;
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'pick-chip';
      chip.setAttribute('aria-pressed', String(Boolean(item.selected)));
      chip.setAttribute('aria-disabled', String(!item.open));
      chip.title = item.note ?? item.name;
      const gate = item.gate;
      const met = gate && item.record >= gate.bpm;
      chip.innerHTML = `<span class="pick-name">${item.open ? '' : icon('lock', { size: 12 })}${item.name}</span>
        <span class="pick-meta">${item.record ? `${icon('trophy', { size: 11 })}${item.record}` : ''}${gate
          ? `<i class="pick-lv ${met ? 'met' : ''}" style="--c:${TRACK[gate.track].color}" title="${TRACK[gate.track].name} Lv.${gate.level} 考核 @${gate.bpm}">Lv${gate.level}</i>` : ''}</span>`;
      chip.onclick = () => item.open ? onPick(item.key) : onLocked?.(item.note ?? '');
      chips.append(chip);
    }
    group.append(title, chips);
    return group;
  }));
  if (hiddenLocked.size) {
    const more = document.createElement('button');
    more.type = 'button';
    more.className = 'pick-more';
    more.textContent = `+${hiddenLocked.size} 个待解锁`;
    more.onclick = () => { root.dataset.expanded = '1'; renderPicker(root, items, { onPick, onLocked, sort, lockedShown }); };
    root.append(more);
  }
}
