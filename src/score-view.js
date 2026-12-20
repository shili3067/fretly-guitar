import { cursorX } from './score-cursor.js';
const scoreImages = import.meta.glob('../assets/scores/*/system-*.svg', {
  eager: true,
  query: '?fretly-tab',
  import: 'default',
});

const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

export function mountScore(container, score, title, key, selected, unlockedThrough, onMeasure, view = {}, onViewChange = () => {}) {
  const systems = new Map();
  const eventsByMeasure = Array.from({ length: score.svgBars.length }, () => []);
  for (const event of score.events) {
    eventsByMeasure[Math.floor(event.at / score.meter)].push(event);
  }
  score.svgBars.forEach((bar, i) => {
    const [file, left, right, width, height, top, lyrics, staffEnd] = bar;
    if (!systems.has(file)) systems.set(file, { file, width, height, top, staffEnd, measures: [] });
    systems.get(file).measures.push({ number: i + 1, left, right, lyrics });
  });
  let y = 0;
  const rows = Array.from(systems.values(), ({ file, width, height, top, staffEnd, measures }) => {
    const lyricLines = Math.max(0, ...measures.map(bar => bar.lyrics?.length ?? 0));
    const tabEnd = staffEnd ?? (score.melody ? height : top + 76);
    const rowHeight = tabEnd + lyricLines * 19 + 12;
    const row = `<svg class="score-system" x="0" y="${y}" width="${width}" height="${rowHeight}" viewBox="0 0 ${width} ${rowHeight}">
      <svg width="${width}" height="${tabEnd}" overflow="hidden"><image href="${score.images?.[file] ?? (score.imageBase ? score.imageBase + file : scoreImages[`../assets/scores/${score.directory}/${file}`])}" width="${width}" height="${height}"/></svg>
      ${measures.map(({ number, left, right, lyrics }) => {
        const width = right - left;
        return `<g class="score-hit${selected.includes(number) ? ' selected-measure' : ''}${number > unlockedThrough ? ' locked-measure' : ''}" data-measure="${number}" role="button" tabindex="0" aria-label="第 ${number} 小节" aria-pressed="${selected.includes(number)}" aria-disabled="${number > unlockedThrough}">
          <rect class="score-highlight" x="${left}" y="${top}" width="${width}" height="${tabEnd - top}" rx="3"/>
          ${(lyrics ?? []).map((text, i) => `<text class="score-line-lyrics" x="${left + width / 2}" y="${tabEnd + 14 + i * 19}" style="font-size:${Math.min(14, (width - 8) / text.length)}px">${escape(text)}</text>`).join('')}
          <line class="score-cursor" x1="${left}" x2="${left}" y1="${top}" y2="${tabEnd}"/>
          <rect class="score-click-target" x="${left}" y="0" width="${width}" height="${rowHeight}"/>
        </g>`;
      }).join('')}
    </svg>`;
    y += rowHeight;
    return row;
  });
  const width = Math.max(...Array.from(systems.values(), row => row.width));
  const total = score.svgBars.length;
  const all = selected.length === total;
  const mac = (window.fretlyDesktop?.platform ?? navigator.platform).match(/darwin|mac/i);
  const selectionText = all ? '全曲' : selected.length === 1 ? `第 ${selected[0]} 小节`
    : selected.at(-1) - selected[0] === selected.length - 1
      ? `第 ${selected[0]}–${selected.at(-1)} 小节` : `已选 ${selected.length} 小节`;
  container.innerHTML = `<div class="score-reader" data-selection="${key}">
    <div class="score-tools" role="toolbar" aria-label="曲谱控制">
      <div class="score-scale">
      <button class="btn btn-sm btn-outline-light" data-zoom-out aria-label="缩小曲谱">−</button>
      <label class="score-zoom">缩放 <input type="range" min="50" max="250" step="10" value="${view.zoom ?? 100}" aria-label="曲谱缩放"><output></output></label>
      <button class="btn btn-sm btn-outline-light" data-zoom-in aria-label="放大曲谱">+</button>
      <button class="btn btn-sm btn-outline-light" data-fit title="恢复适宽 (0)">适宽</button>
      </div>
      <button class="btn btn-sm btn-outline-light" data-paper title="切换浅色和深色谱纸" aria-pressed="${view.paper !== false}">浅色谱纸</button>
      <span class="score-location" title="当前小节 / 全曲小节数"><b data-now></b> / ${total}</span>
      <span class="score-range" title="拖动选段，按住 Shift、Ctrl 或 ⌘ 追加或取消小节">${selectionText}</span>
      <button class="btn btn-sm btn-outline-light" data-all aria-pressed="${all}" aria-keyshortcuts="Meta+A Control+A" title="全选曲谱 (⌘A / Ctrl+A)">全选 <kbd>${mac ? '⌘A' : 'Ctrl+A'}</kbd></button>
      <button class="btn btn-sm btn-outline-light" data-follow aria-pressed="${view.follow !== false}">跟随播放</button>

    </div>${score.events.some(event => event.frets) ? '<div class="score-grip" data-score-grip>当前弦位</div>' : ''}<div class="score-scroll"><svg class="whole-score" viewBox="0 0 ${width} ${y}" aria-label="${escape(title)}完整六线谱">${rows.join('')}</svg></div></div>`;
  const reader = container.firstElementChild;
  // 全选时不再给每个小节描边，否则整页都是框，看不出正在弹哪一小节
  reader.classList.toggle('all-selected', all);
  const now = reader.querySelector('[data-now]');
  // 谱面有白字（深底谱）和黑字（白底谱）两种，反色只能用在白字谱上
  const firstImage = reader.querySelector('.score-system image')?.getAttribute('href');
  if (firstImage) fetch(firstImage).then(response => response.text()).then(text => {
    reader.classList.toggle('score-dark-ink', !/fill="#ffffff"/i.test(text));
  }).catch(() => {});
  const viewport = reader.querySelector('.score-scroll');
  const sheet = viewport.firstElementChild;
  const paper = reader.querySelector('[data-paper]');
  const applyPaper = () => {
    reader.classList.toggle('score-paper', view.paper !== false);
    paper.setAttribute('aria-pressed', String(view.paper !== false));
  };
  applyPaper();
  paper.onclick = () => {
    view.paper = view.paper === false;
    applyPaper();
    onViewChange();
  };
  const slider = reader.querySelector('input');
  let resumeFollowAt = 0;
  const setZoom = value => {
    const old = (view.zoom ?? 100) / 100;
    view.zoom = Math.max(50, Math.min(250, Number(value)));
    const ratio = view.zoom / 100 / old;
    const centerY = viewport.scrollTop + viewport.clientHeight / 2;
    const centerX = viewport.scrollLeft + viewport.clientWidth / 2;
    sheet.style.width = `${view.zoom}%`;
    slider.value = view.zoom;
    reader.querySelector('.score-zoom output').textContent = `${view.zoom}%`;
    reader.querySelector('[data-zoom-out]').disabled = view.zoom === 50;
    reader.querySelector('[data-zoom-in]').disabled = view.zoom === 250;
    viewport.scrollTop = centerY * ratio - viewport.clientHeight / 2;
    viewport.scrollLeft = centerX * ratio - viewport.clientWidth / 2;
    resumeFollowAt = performance.now() + 3000;
  };
  setZoom(view.zoom ?? 100);
  resumeFollowAt = 0; // 打开谱面时的初始缩放不算手动操作
  viewport.scrollTop = view.top ?? 0;
  viewport.scrollLeft = view.left ?? 0;
  slider.oninput = () => setZoom(slider.value);
  slider.onchange = onViewChange;
  reader.querySelector('[data-zoom-out]').onclick = () => { setZoom(view.zoom - 10); onViewChange(); };
  reader.querySelector('[data-zoom-in]').onclick = () => { setZoom(view.zoom + 10); onViewChange(); };
  reader.querySelector('[data-fit]').onclick = () => { setZoom(100); onViewChange(); };
  reader.querySelector('[data-all]').onclick = () => { if (!all) onMeasure(1, total); };
  reader.querySelector('[data-follow]').onclick = event => {
    view.follow = view.follow === false;
    event.currentTarget.setAttribute('aria-pressed', String(view.follow));
    resumeFollowAt = 0;
    onViewChange();
  };
  viewport.addEventListener('scroll', () => { view.top = viewport.scrollTop; view.left = viewport.scrollLeft; });
  viewport.addEventListener('wheel', () => { resumeFollowAt = performance.now() + 3000; }, { passive: true });
  const measures = Array.from(viewport.querySelectorAll('[data-measure]'));
  let drag;
  let handledMouse = false;
  let dragFrame;
  const paintDrag = () => {
    if (!drag) return;
    for (const measure of measures) {
      const n = Number(measure.dataset.measure);
      measure.classList.toggle('drag-measure', n >= Math.min(drag.from, drag.to) && n <= Math.max(drag.from, drag.to));
    }
  };
  const dragTick = () => {
    if (!drag || !viewport.isConnected) return;
    const rect = viewport.getBoundingClientRect();
    const speed = (pos, low, high) => pos < low + 48 ? -Math.min(18, (low + 48 - pos) / 3) : pos > high - 48 ? Math.min(18, (pos - high + 48) / 3) : 0;
    viewport.scrollTop += speed(drag.y, rect.top, rect.bottom);
    viewport.scrollLeft += speed(drag.x, rect.left, rect.right);
    const x = Math.max(rect.left + 2, Math.min(rect.right - 18, drag.x));
    const y = Math.max(rect.top + 2, Math.min(rect.bottom - 18, drag.y));
    const to = numberAt(document.elementFromPoint(x, y));
    if (to && to !== drag.to) { drag.to = to; paintDrag(); }
    dragFrame = requestAnimationFrame(dragTick);
  };
  const numberAt = target => Number(target?.closest('[data-measure]')?.dataset.measure);
  const clearDrag = () => {
    for (const measure of measures) measure.classList.remove('drag-measure');
    drag = null;
    cancelAnimationFrame(dragFrame);
  };
  viewport.addEventListener('pointerdown', event => {
    const from = numberAt(event.target);
    if (event.pointerType !== 'mouse' || event.button !== 0 || !from) return;
    handledMouse = false;
    drag = { from, to: from, extend: event.shiftKey || event.ctrlKey || event.metaKey, id: event.pointerId, x: event.clientX, y: event.clientY };
    event.preventDefault();
    viewport.setPointerCapture(event.pointerId);
    paintDrag();
    dragFrame = requestAnimationFrame(dragTick);
  });
  viewport.addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.id) return;
    drag.x = event.clientX;
    drag.y = event.clientY;
    const to = numberAt(document.elementFromPoint(event.clientX, event.clientY));
    if (to && to !== drag.to) { drag.to = to; paintDrag(); }
  });
  viewport.addEventListener('pointercancel', clearDrag);
  viewport.addEventListener('lostpointercapture', clearDrag);
  viewport.addEventListener('pointerup', event => {
    if (!drag || event.pointerId !== drag.id) return;
    const { from, to, extend } = drag;
    clearDrag();
    if (viewport.hasPointerCapture(event.pointerId)) viewport.releasePointerCapture(event.pointerId);
    handledMouse = true;
    onMeasure(from, to, extend);
  });
  viewport.addEventListener('click', event => {
    if (handledMouse) { handledMouse = false; return; }
    const bar = numberAt(event.target);
    if (bar) onMeasure(bar, bar, event.shiftKey);
  });
  viewport.addEventListener('keydown', event => {
    const bar = numberAt(event.target);
    if (!bar || !['Enter', ' '].includes(event.key)) return;
    event.preventDefault();
    event.stopPropagation();
    onMeasure(bar, bar, event.shiftKey);
  });
  let current = -1;
  let previousGrip;
  let followedRow;
  let targetTop = null;
  let targetLeft = null;
  const grip = reader.querySelector('[data-score-grip]');
  const update = (beat, active) => {
    const index = Math.floor(beat / score.meter);
    const measure = measures[index];
    if (!measure) return;
    if (current !== index) {
      measures[current]?.classList.remove('current-measure');
      measure.classList.add('current-measure');
      current = index;
      now.textContent = String(index + 1);
    }
    if (!active || drag || view.follow === false || performance.now() < resumeFollowAt) targetTop = targetLeft = null;
    if (active && !drag && view.follow !== false && performance.now() >= resumeFollowAt) {
      // 一换行就把当前行滚到顶部，下一行提前露出来；只在换行/换小节时滚一次，避免动画被反复打断
      const system = measure.closest('.score-system');
      const bounds = viewport.getBoundingClientRect();
      const cell = measure.querySelector('.score-click-target').getBoundingClientRect();
      const row = system.getBoundingClientRect();
      if (system !== followedRow || row.top < bounds.top || row.bottom > bounds.bottom) {
        followedRow = system;
        targetTop = viewport.scrollTop + row.top - bounds.top - 8;
      }
      if (cell.left < bounds.left || cell.right > bounds.right) targetLeft = viewport.scrollLeft + cell.left - bounds.left - 8;
      // 每帧推进一点，不用浏览器的平滑滚动（重绘时容易被打断，表现为翻页迟到）
      const step = (target, position, apply) => {
        if (target === null) return null;
        const gap = target - position;
        if (Math.abs(gap) < 1) { apply(target); return null; }
        apply(position + gap * .25);
        return target;
      };
      targetTop = step(targetTop, viewport.scrollTop, value => { viewport.scrollTop = value; });
      targetLeft = step(targetLeft, viewport.scrollLeft, value => { viewport.scrollLeft = value; });
    }
    const [ , left, right ] = score.svgBars[index];
    const events = eventsByMeasure[index];
    const note = events.findLast(event => event.at <= beat);
    if (grip && note !== previousGrip) {
      previousGrip = note;
      const frets = note?.frets;
      grip.innerHTML = `<span>${frets?.filter(fret => fret !== null).length > 1 ? '同时拨弦' : '当前弦位'}</span>` +
        Array.from({ length: 6 }, (_, i) => {
          const fret = frets?.[5 - i];
          return `<span class="score-grip-string"><small>${6 - i} 弦</small><b>${fret ?? '—'}</b></span>`;
        }).join('');
    }
    const x = cursorX(events, beat, { left, right, barStart: index * score.meter, barEnd: (index + 1) * score.meter });
    const cursor = measure.querySelector('.score-cursor');
    cursor.setAttribute('x1', x);
    cursor.setAttribute('x2', x);
    viewport.classList.toggle('score-playing', active);
  };
  update.destroy = clearDrag;
  return update;
}
