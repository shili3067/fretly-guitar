import { useState } from 'react';
import { difficulty, TIERS } from '../ui/picker.js';
import { TRACKS } from '../progress/tracks.js';
import { Icon } from './Icon.jsx';

const TRACK = Object.fromEntries(TRACKS.map(track => [track.id, track]));
const tierOf = score => TIERS.find(([, limit]) => score < limit)[0];

export function Choices({ id, className = 'choices', label, data, collapseLocked = false, disabledIndex, hidden }) {
  const [showAll, setShowAll] = useState(false);
  const { labels, selected, choose } = data;
  const isOn = i => Array.isArray(selected) ? selected.includes(i) : i === selected;
  const locked = labels.flatMap((text, i) => text.startsWith('🔒') ? [i] : []);
  const concealed = collapseLocked && !showAll && locked.length > 1 ? new Set(locked.slice(1)) : new Set();
  return (
    <div id={id} className={className} aria-label={label} hidden={hidden}>
      {labels.map((text, i) => (
        <button key={i} className="btn btn-sm btn-outline-light" aria-pressed={isOn(i)} aria-disabled={i === disabledIndex ? true : undefined} hidden={concealed.has(i)} onClick={() => choose(i)}>{text}</button>
      ))}
      {concealed.size > 0 && <button className="btn btn-sm btn-link more-locked" onClick={() => setShowAll(true)}>+{concealed.size} 个待解锁</button>}
    </div>
  );
}

function PickChip({ item, onPick, onLocked }) {
  const { gate } = item;
  return (
    <button type="button" className="pick-chip" aria-pressed={Boolean(item.selected)} aria-disabled={!item.open} title={item.note ?? item.name} onClick={() => item.open ? onPick(item.key) : onLocked?.(item.note ?? '')}>
      <span className="pick-name">{!item.open && <Icon name="lock" size={12} />}{item.name}</span>
      <span className="pick-meta">
        {item.record ? <><Icon name="trophy" size={11} />{item.record}</> : null}
        {gate && <i className={`pick-lv ${item.record >= gate.bpm ? 'met' : ''}`} style={{ '--c': TRACK[gate.track].color }} title={`${TRACK[gate.track].name} Lv.${gate.level} 考核 @${gate.bpm}`}>Lv{gate.level}</i>}
      </span>
    </button>
  );
}

/** 按难度排序、分档（入门 / 进阶 / 高手），只露出前两个未解锁项 */
export function Picker({ id, label, data, children }) {
  const [expanded, setExpanded] = useState(false);
  const { items, onPick, onLocked, sort = true } = data;
  const ranked = items.map((item, order) => ({ ...item, order, score: difficulty(item.info, item.gate) }));
  if (sort) ranked.sort((a, b) => a.score - b.score || a.order - b.order);
  const lockedKeys = ranked.filter(item => !item.open).map(item => item.key);
  const concealed = new Set(expanded ? [] : lockedKeys.slice(2));
  const groups = new Map();
  for (const item of ranked) {
    const name = item.group ?? tierOf(item.score);
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name).push(item);
  }
  const tierNames = TIERS.map(([name]) => name);
  const order = [...tierNames, ...[...groups.keys()].filter(name => !tierNames.includes(name))];
  return (
    <div id={id} className="picker" aria-label={label}>
      {order.filter(name => groups.get(name)?.some(item => !concealed.has(item.key))).map(name => (
        <div key={name} className="pick-group">
          <h4>{name}</h4>
          <div className="pick-chips">
            {groups.get(name).filter(item => !concealed.has(item.key)).map(item => <PickChip key={item.key} item={item} onPick={onPick} onLocked={onLocked} />)}
          </div>
        </div>
      ))}
      {concealed.size > 0 && <button type="button" className="pick-more" onClick={() => setExpanded(true)}>+{concealed.size} 个待解锁</button>}
      {children}
    </div>
  );
}
