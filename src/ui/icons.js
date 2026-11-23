// 线条图标（24×24，currentColor 描边），手绘以免引入图标库。
const P = {
  strum: '<path d="M4.6 5.4c4.4-2.6 10.4-2.6 14.8 0 .9 4.6-2.6 11.4-7.4 15.1-4.8-3.7-8.3-10.5-7.4-15.1z"/><path d="M8.5 8c2.3-.9 4.7-.9 7 0"/>',
  finger: '<path d="M4 3v18M9 3v18M14 3v18M19 3v18"/><circle cx="14" cy="11" r="2.6" fill="currentColor" stroke="none"/>',
  sing: '<rect x="9" y="2.5" width="6" height="11.5" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3.5M8.5 21.5h7"/>',
  theory: '<path d="M9 18V5.5l11-2.5v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  fretboard: '<rect x="2.5" y="6" width="19" height="12" rx="1.5"/><path d="M2.5 10h19M2.5 14h19M8.5 6v12M14.5 6v12"/><circle cx="11.5" cy="12" r="1.3" fill="currentColor" stroke="none"/>',
  ap: '<path d="M7 3v7a3 3 0 0 0 6 0V3M10 13v8.5"/><path d="M16.5 8.5a4 4 0 0 1 0 5M19.5 6a8 8 0 0 1 0 10"/>',
  rhythm: '<path d="M7.5 21.5h9L14 3h-4z"/><path d="M12 15.5l5.5-8"/><circle cx="17.5" cy="7.5" r="1.2" fill="currentColor"/>',
  chords: '<rect x="5" y="2.5" width="14" height="19" rx="1.5"/><path d="M5 8h14M5 13.5h14M9.7 2.5v19M14.3 2.5v19"/><circle cx="9.7" cy="10.8" r="1.6" fill="currentColor" stroke="none"/><circle cx="14.3" cy="16.2" r="1.6" fill="currentColor" stroke="none"/>',
  song: '<circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2.5a9.5 9.5 0 0 1 9.5 9.5"/>',
  flame: '<path d="M12 2.5c.8 3.6 5.5 5.3 5.5 10.6a5.5 5.5 0 0 1-11 0c0-2.8 1.6-4.2 2.2-6.4 1.1 1 1.8 2.3 2 3.9 1.4-2.4 1.7-5.2 1.3-8.1z"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/>',
  check: '<path d="M4.5 12.5l5 5L19.5 7"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  trophy: '<path d="M8 21.5h8M12 16.5v5M7 3.5h10v5.5a5 5 0 0 1-10 0z"/><path d="M7 5.5H4a3 3 0 0 0 3 4.5M17 5.5h3a3 3 0 0 1-3 4.5"/>',
  target: '<circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>',
  star: '<path d="M12 2.8l2.8 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17l-5.7 3.1 1.2-6.3-4.6-4.4 6.3-.8z"/>',
  timer: '<circle cx="12" cy="13.5" r="8"/><path d="M12 9.5v4l2.5 2.5M9 2.5h6"/>',
  book: '<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H20v15H5.5A1.5 1.5 0 0 0 4 19.5z"/><path d="M4 19.5A1.5 1.5 0 0 0 5.5 21H20"/>',
  up: '<path d="M12 20V5M5.5 11.5L12 5l6.5 6.5"/>',
  down: '<path d="M12 4v15M5.5 12.5L12 19l6.5-6.5"/>',
  play: '<path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/>',
  help: '<circle cx="12" cy="12" r="9.5"/><path d="M9.5 9.3a2.6 2.6 0 0 1 5 .9c0 1.8-2.5 2.2-2.5 4"/><circle cx="12" cy="17.3" r=".6" fill="currentColor"/>',
  link: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 19V7.5A1.5 1.5 0 0 1 5.5 6H10"/>',
  hand: '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 10.5V4a1.5 1.5 0 0 1 3 0v6.5M14 10.5V5.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7h-.5a6 6 0 0 1-4.6-2.2L3 16a1.6 1.6 0 0 1 2.4-2.1L8 16"/>',
  sync: '<path d="M20 11a8 8 0 0 0-14.5-4.5M4 13a8 8 0 0 0 14.5 4.5"/><path d="M5.5 2.5v4h4M18.5 21.5v-4h-4"/>',
  cloudOff: '<path d="M3 3l18 18M8 7.3A6 6 0 0 1 17.6 10H18a4 4 0 0 1 2.7 7M16 19H7a4.5 4.5 0 0 1-1.8-8.6"/>',
  expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  compress: '<path d="M4 14h5v5M20 14h-5v5M4 10h5V5M20 10h-5V5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/>',
  sprout: '<path d="M7 20h10M12 20v-8M12 12a5 5 0 0 1 5-5h2v2a5 5 0 0 1-5 5h-2M12 15a4 4 0 0 0-4-4H6v2a4 4 0 0 0 4 4h2"/>',
  branch: '<path d="M6 3v18M6 12l6-4v6l6-4v6"/>',
  crown: '<path d="M4 18h16l1-12-5 4-4-6-4 6-5-4z"/>',
  tool: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  kilohour: '<path d="M17 6.5a8 8 0 1 0 2.5 5.5M7 6v12M8 12l5.5-6M8 12l6 6"/>',
};

export const SLOT_ICON = { fretboard: 'fretboard', rhythm: 'rhythm', chords: 'chords', song: 'song', ear: 'ap' };

export function icon(name, { size = 18, cls = '' } = {}) {
  return `<svg class="icon ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] ?? ''}</svg>`;
}

// 总等级徽章：盾形，按段位变色（青铜 1–3 / 白银 4–6 / 黄金 7–8 / 钻石 9–10）
export const TIER_COLORS = [
  ['#c98a5a', '#7b4a2b'], ['#c98a5a', '#7b4a2b'], ['#c98a5a', '#7b4a2b'],
  ['#d9dde3', '#7d8590'], ['#d9dde3', '#7d8590'], ['#d9dde3', '#7d8590'],
  ['#f5cd6b', '#b07a1c'], ['#f5cd6b', '#b07a1c'],
  ['#9fe6ff', '#3a7bd5'], ['#9fe6ff', '#3a7bd5'],
];
let shieldId = 0;
export function shield(level, { size = 40, progress = 0 } = {}) {
  const [light, dark] = TIER_COLORS[Math.max(0, Math.min(9, level - 1))];
  const id = `sh${++shieldId}`;
  const ring = 2 * Math.PI * 47;
  return `<svg class="shield" width="${size}" height="${size}" viewBox="0 0 104 104" aria-hidden="true">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></linearGradient></defs>
    <circle cx="52" cy="52" r="47" fill="none" stroke="#ffffff1a" stroke-width="6"/>
    <circle cx="52" cy="52" r="47" fill="none" stroke="${light}" stroke-width="6" stroke-linecap="round"
      stroke-dasharray="${(ring * progress).toFixed(1)} ${ring.toFixed(1)}" transform="rotate(-90 52 52)"/>
    <path d="M52 16l28 10v20c0 18-12 30-28 36-16-6-28-18-28-36V26z" fill="url(#${id})" stroke="#0006" stroke-width="2"/>
    <path d="M52 22l22 8v16c0 14-9 24-22 29" fill="none" stroke="#fff5" stroke-width="2"/>
    <text x="52" y="60" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="30" fill="#1a1208">${level}</text>
  </svg>`;
}

/** 圆环进度 + 中间图标 */
export function ring(iconName, progress, { size = 52, color = 'currentColor', label = '' } = {}) {
  const r = 21;
  const c = 2 * Math.PI * r;
  return `<span class="ring" style="--track:${color};width:${size}px;height:${size}px">
    <svg viewBox="0 0 50 50" width="${size}" height="${size}" aria-hidden="true"><circle cx="25" cy="25" r="${r}" fill="none" stroke="#ffffff14" stroke-width="4"/>
    <circle cx="25" cy="25" r="${r}" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round" stroke-dasharray="${(c * progress).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 25 25)"/></svg>
    ${icon(iconName, { size: Math.round(size * 0.42) })}${label ? `<b>${label}</b>` : ''}</span>`;
}
