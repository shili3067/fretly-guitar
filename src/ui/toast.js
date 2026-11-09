// 轻量提示：经验、纪录、升级。不打断练习，3 秒自动消失。
import { icon, shield } from './icons.js';
export function toast(html, { tone = 'xp', duration = 3200 } = {}) {
  const root = document.getElementById('toasts');
  if (!root) return;
  const item = document.createElement('div');
  item.className = `toast-item toast-${tone}`;
  item.innerHTML = html;
  root.append(item);
  while (root.children.length > 4) root.firstElementChild.remove();
  setTimeout(() => item.classList.add('leaving'), duration);
  setTimeout(() => item.remove(), duration + 400);
}

export function levelUp({ name, level, title, color, track }) {
  const overlay = document.createElement('div');
  overlay.className = 'levelup';
  overlay.style.setProperty('--track', color ?? 'var(--accent)');
  overlay.innerHTML = `<div class="levelup-card" role="alert"><div class="levelup-icon">${track ? icon(track, { size: 46 }) : shield(level, { size: 110, progress: 1 })}</div>
    <small>${name}</small><strong>Lv.${level}</strong>${title ? `<span>${title}</span>` : ''}</div>`;
  overlay.onclick = () => overlay.remove();
  document.body.append(overlay);
  setTimeout(() => overlay.remove(), 5000);
}
