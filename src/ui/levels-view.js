import { TOTAL_LEVELS, TRACKS, XP_TO_REACH } from '../progress/tracks.js';
import { icon, ring, shield } from './icons.js';

const esc = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const pct = value => `${Math.round(value * 100)}%`;
const TRACK = Object.fromEntries(TRACKS.map(track => [track.id, track]));
const xpRange = track => track.level === 10
  ? [XP_TO_REACH[9], XP_TO_REACH[9]] : [XP_TO_REACH[track.level - 1], XP_TO_REACH[track.level]];

/** 页头：盾形徽章 + 称号 */
export function renderChip({ total, tracks }) {
  const ready = tracks.filter(track => track.blockedBy === 'gate').length;
  document.getElementById('levelBadge').innerHTML = shield(total.level, { size: 40, progress: total.progress });
  document.getElementById('levelTitle').textContent = total.title;
  document.getElementById('levelSub').textContent = `Lv.${total.level}`;
  document.getElementById('levelChip').classList.toggle('has-ready', ready > 0);
  document.getElementById('levelChip').title = ready ? `${ready} 条技能线可以考核升级` : `总等级 ${total.level}`;
}

/** 侧栏：六条技能线的小圆环 */
// 技能环下面的两字名，窄侧栏放得下
const SHORT = { strum: '扫弦', finger: '指弹', sing: '弹唱', theory: '乐理', fretboard: '爬格', ap: '音感' };
export function renderSkillStrip(root, { tracks }) {
  root.innerHTML = tracks.map(track =>
    `<button class="skill" data-track="${track.id}" style="--track:${track.color}" title="${track.name} Lv.${track.level}${track.blockedBy === 'gate' ? ' · 可考核' : ''}">
      ${ring(track.id, track.level === 10 ? 1 : track.xpInto, { size: 38, color: track.color })}
      <span>${SHORT[track.id] ?? track.name}</span><small>Lv.${track.level}</small>${track.blockedBy === 'gate' ? '<i class="dot"></i>' : ''}</button>`).join('');
}

/** 练习区标题旁：当前技能线 + 经验条 */
export function trackPill(track) {
  const [floor, need] = xpRange(track);
  return `<span class="track-pill" style="--track:${track.color}">${icon(track.id, { size: 15 })}${track.name}<b>Lv.${track.level}</b>
    <i class="mini-xp" title="${Math.min(need - floor, Math.floor(track.xp - floor))}/${need - floor} XP"><i style="width:${pct(track.level === 10 ? 1 : track.xpInto)}"></i></i></span>`;
}

function gateRow(r) {
  const state = r.done ? 'done' : r.soon ? 'soon' : 'todo';
  return `<li class="gate gate-${state}" title="${r.mic && !r.done ? '接入麦克风后自动判定，现在先自评' : ''}">
    <span class="gate-icon">${icon(r.done ? 'check' : r.kind ?? 'target', { size: 15 })}</span>
    <span class="gate-text">${esc(r.text)}</span>
    ${r.self && !r.done ? `<button class="btn btn-sm btn-outline-light" data-self="${r.id}">${icon('hand', { size: 14 })} 做到了</button>`
      : r.detail && !r.done ? `<span class="gate-num">${esc(r.detail)}</span>` : ''}
    ${!r.done && !r.self && !r.soon ? `<i class="gate-bar"><i style="width:${pct(r.progress)}"></i></i>` : ''}</li>`;
}

function trackCard(track, open) {
  const max = track.level === 10;
  const [floor, need] = xpRange(track);
  const done = max ? 0 : track.gate.filter(r => r.done).length;
  const status = max ? ['满级', 'max'] : track.blockedBy === 'gate' ? ['可考核', 'ready']
    : track.blockedBy === 'xp' ? ['攒经验', 'xp'] : ['进行中', 'both'];
  const pips = Array.from({ length: 10 }, (_, i) => `<i class="${i < track.level ? 'on' : ''}"></i>`).join('');
  return `<article class="track-card" style="--track:${track.color}">
    <div class="track-top">${ring(track.id, max ? 1 : track.xpInto, { size: 58, color: track.color })}
      <div class="track-name"><strong>${track.name}</strong><small>${track.blurb}</small></div>
      <div class="track-lv"><small>Lv</small>${track.level}</div></div>
    <div class="pips" title="${track.level}/10 级">${pips}</div>
    <div class="xp-line"><div class="xp-bar"><i style="width:${pct(max ? 1 : track.xpInto)}"></i></div>
      <span>${max ? 'MAX' : `${Math.min(need - floor, Math.floor(track.xp - floor))}<small>/${need - floor} XP</small>`}</span></div>
    ${max ? '' : `<details ${open ? 'open' : ''}><summary><span class="status status-${status[1]}">${status[0]}</span>
      Lv.${track.level + 1} 条件 <b>${done}/${track.gate.length}</b></summary><ul class="gates">${track.gate.map(gateRow).join('')}</ul></details>`}
  </article>`;
}

export function renderLevelDialog(root, { total, tracks }, log = [], { onSelfCheck, focus } = {}) {
  const next = TOTAL_LEVELS[total.level];
  document.getElementById('levelDialogEyebrow').textContent = '六条技能线';
  document.getElementById('levelDialogTitle').textContent = '我的等级';
  const totalXp = tracks.reduce((sum, track) => sum + track.xp, 0);
  root.innerHTML = `<div class="hero">${shield(total.level, { size: 92, progress: total.progress })}
      <div class="hero-text"><div class="hero-row"><strong>${total.title}</strong>${next ? `<span>下一级 · ${next.title}</span>` : ''}</div>
      <div class="xp-bar big"><i style="width:${pct(total.progress)}"></i></div>
      <div class="hero-stats"><span>${icon('star', { size: 14 })} 等级和 ${total.sum}${next ? `/${next.sum}` : ''}</span><span>${icon('up', { size: 14 })} ${Math.floor(totalXp)} XP</span></div></div></div>
    <div class="track-grid">${tracks.map(track => trackCard(track, track.id === focus || track.blockedBy === 'gate')).join('')}</div>
    ${log.length ? `<h3 class="log-title">最近获得</h3><ul class="xp-log">${log.filter(entry => entry.track !== 'all').slice(-6).reverse().map(entry => {
      const track = TRACK[entry.track];
      return `<li style="--track:${track?.color ?? 'var(--accent)'}">${icon(entry.track, { size: 14 })}<span>${esc(entry.reason)}</span><b>${entry.xp ? `+${entry.xp}` : '升级'}</b></li>`;
    }).join('')}</ul>` : ''}
    <details class="level-help"><summary>${icon('help', { size: 14 })} 规则</summary>
      <p>升级 = 经验够 + 条件达成。练 1 分钟 ≈ 1 XP，同一项超 10 分钟减半；弹干净、破纪录、任务、打卡另有奖励。经验不会掉。</p>
      <p>绝对音感：研究中约十分之一的成人能练到标准，停在中段很正常，总等级按六线之和算。</p></details>`;
  root.onclick = event => {
    const button = event.target.closest('[data-self]');
    if (!button) return;
    if (button.dataset.confirm !== '1') {
      button.dataset.confirm = '1';
      button.textContent = '再点确认';
      return;
    }
    onSelfCheck?.(button.dataset.self);
  };
}
