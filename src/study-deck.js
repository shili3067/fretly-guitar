// 卡片式课程：只有左右翻页。进入带声音的页面自动播放一次。
import { animation } from './study-anim.js';

const esc = text => String(text).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function seats({ seats: items, on = [], numbers, labels }) {
  return `<div class="deck-seats">${items.map((item, i) => `<div class="deck-seat${on.includes(i) ? ' on' : ''}">
    ${numbers || labels ? `<small>${labels?.[i] ?? i + 1}</small>` : ''}<b>${esc(item)}</b></div>`).join('')}</div>`;
}

/** 六线谱示意。marks: [[弦下标（0 = 最细）, 数字]]，lit: 高亮哪根弦 */
function tab({ tab: marks, lit }) {
  const y = string => 16 + string * 22;
  return `<svg class="deck-tab" viewBox="0 0 520 142" role="img" aria-label="六线谱">
    ${[0, 1, 2, 3, 4, 5].map(string => `<line x1="10" x2="510" y1="${y(string)}" y2="${y(string)}" class="${string === lit ? 'lit' : ''}"/>`).join('')}
    ${marks.map(([string, fret], i) => `<g><circle cx="${260 + i * 60}" cy="${y(string)}" r="15"/><text x="${260 + i * 60}" y="${y(string) + 7}">${fret}</text></g>`).join('')}
  </svg>`;
}

export function mountDeck(root, { lesson, cards, saved, chordDiagram, figure, onSong, usedIn = [], onSound, onStop, onPage, onDone }) {
  const total = cards.length + 1;
  const right = new Set(saved.deckRight ?? []);
  let page = Math.min(saved.card ?? 0, total - 1);
  root.innerHTML = `<div class="deck">
    <header class="deck-head"><h2>${esc(lesson.title)}</h2><span class="deck-keys"><kbd>空格</kbd> 重放 <kbd>回车</kbd> 下一页</span><span data-deck-count></span></header>
    <div class="deck-bar">${Array.from({ length: total }, () => '<i></i>').join('')}</div>
    <div class="deck-stage">
      <button class="deck-arrow" data-deck-turn="-1" aria-label="上一页">‹</button>
      <section class="deck-card" data-deck-card aria-live="polite"></section>
      <button class="deck-arrow" data-deck-turn="1" aria-label="下一页">›</button>
    </div></div>`;
  const card = root.querySelector('[data-deck-card]');
  const visual = item => !item ? '' : item.seats ? seats(item) : item.tab ? tab(item) : item.chord ? `<div class="deck-chord">${chordDiagram(item.chord, true)}</div>` : item.fig ? `<div class="deck-fig">${figure(item.fig)}</div>` : item.anim ? animation(item.anim) : '';
  const finished = () => cards.every((item, i) => !item.quiz || right.has(i));
  const answerNeeded = () => cards[page]?.quiz && !right.has(page);

  function paint() {
    const item = cards[page];
    if (!item) {
      const ok = finished();
      card.innerHTML = `<p class="deck-label">${ok ? '完成' : '还差一点'}</p><p class="deck-big">${ok ? '这节学完了' : '前面还有题没答对'}</p>
        <p class="deck-small">${ok ? '可以去弹一弹了。' : '往回翻，把题答对就完成了。'}</p>${ok && usedIn.length ? `<p class="deck-used">用得上这节的曲子：${usedIn.slice(0, 4).map(esc).join('、')}${usedIn.length > 4 ? ` 等 ${usedIn.length} 首` : ''}</p>` : ''}${ok && onSong ? '<button class="deck-go" data-go-song>去练这首歌 →</button>' : ''}`;
      card.querySelector('[data-go-song]')?.addEventListener('click', onSong);
      if (ok) onDone();
    } else if (item.quiz) {
      card.innerHTML = `<p class="deck-label">想一想</p><p class="deck-big">${esc(item.quiz.q)}</p>
        <div class="deck-options">${item.quiz.options.map((option, i) => `<button data-option="${i}">${esc(option)}</button>`).join('')}</div><p class="deck-small" data-why></p>`;
      for (const button of card.querySelectorAll('[data-option]')) button.onclick = () => {
        const good = Number(button.dataset.option) === item.quiz.answer;
        button.classList.add(good ? 'right' : 'wrong');
        card.querySelector('[data-why]').textContent = good ? item.quiz.why : '再选一次。';
        if (good) { right.add(page); saved.deckRight = [...right]; onPage(page); arrows(); }
      };
    } else {
      card.innerHTML = `${item.label ? `<p class="deck-label">${item.label}</p>` : ''}<p class="deck-big">${esc(item.big)}</p>
        ${item.small ? `<p class="deck-small">${esc(item.small)}</p>` : ''}${visual(item.visual)}
        ${item.sound ? '<button class="deck-replay" data-replay>▶ 再听一遍</button>' : ''}`;
      card.querySelector('[data-replay]')?.addEventListener('click', () => onSound(item.sound));
    }
    root.querySelector('[data-deck-count]').textContent = `${page + 1} / ${total}`;
    root.querySelectorAll('.deck-bar i').forEach((bar, i) => bar.classList.toggle('on', i <= page));
    arrows();
  }
  function arrows() {
    root.querySelector('[data-deck-turn="-1"]').disabled = page === 0;
    root.querySelector('[data-deck-turn="1"]').disabled = page === total - 1 || Boolean(answerNeeded());
  }
  function go(next, playSound = true) {
    if (next < 0 || next >= total || (next > page && answerNeeded())) return;
    page = next;
    onStop();
    paint();
    onPage(page);
    if (playSound && cards[page]?.sound) onSound(cards[page].sound);
  }
  for (const arrow of root.querySelectorAll('[data-deck-turn]')) arrow.onclick = () => go(page + Number(arrow.dataset.deckTurn));
  let touchX = null;
  card.addEventListener('touchstart', event => { touchX = event.touches[0].clientX; }, { passive: true });
  card.addEventListener('touchend', event => {
    if (touchX === null) return;
    const dx = event.changedTouches[0].clientX - touchX;
    touchX = null;
    if (Math.abs(dx) > 60) go(page + (dx < 0 ? 1 : -1));
  });
  paint();
  const turn = step => go(page + step);
  turn.replay = () => { if (cards[page]?.sound) { onStop(); onSound(cards[page].sound); } };
  return turn;
}
