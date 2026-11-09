// 卡片式课程：只有左右翻页。进入带声音的页面自动播放一次。
import { useCallback, useEffect, useImperativeHandle, useRef, useState, forwardRef } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { animation } from '../study-anim.js';

const Html = ({ className, html }) => <div className={className} style={className ? undefined : { display: 'contents' }} dangerouslySetInnerHTML={{ __html: html }} />;

function Seats({ seats, on = [], numbers, labels }) {
  return (
    <div className="deck-seats">
      {seats.map((seat, i) => (
        <div key={i} className={`deck-seat${on.includes(i) ? ' on' : ''}`}>
          {(numbers || labels) && <small>{labels?.[i] ?? i + 1}</small>}
          <b>{seat}</b>
        </div>
      ))}
    </div>
  );
}

/** 六线谱示意。marks: [[弦下标（0 = 最细）, 数字]]，lit: 高亮哪根弦 */
function Tab({ marks, lit }) {
  const y = string => 16 + string * 22;
  return (
    <svg className="deck-tab" viewBox="0 0 520 142" role="img" aria-label="六线谱">
      {[0, 1, 2, 3, 4, 5].map(string => <line key={string} x1="10" x2="510" y1={y(string)} y2={y(string)} className={string === lit ? 'lit' : ''} />)}
      {marks.map(([string, fret], i) => (
        <g key={i}><circle cx={260 + i * 60} cy={y(string)} r="15" /><text x={260 + i * 60} y={y(string) + 7}>{fret}</text></g>
      ))}
    </svg>
  );
}

function Visual({ item, chordDiagram, figure }) {
  if (!item) return null;
  if (item.seats) return <Seats {...item} />;
  if (item.tab) return <Tab marks={item.tab} lit={item.lit} />;
  if (item.chord) return <Html className="deck-chord" html={chordDiagram(item.chord, true)} />;
  if (item.fig) return <Html className="deck-fig" html={figure(item.fig)} />;
  if (item.anim) return <Html html={animation(item.anim)} />;
  return null;
}

function Quiz({ quiz, onRight }) {
  const [marks, setMarks] = useState({});
  const [why, setWhy] = useState('');
  const choose = i => {
    const good = i === quiz.answer;
    setMarks(current => ({ ...current, [i]: good ? 'right' : 'wrong' }));
    setWhy(good ? quiz.why : '再选一次。');
    if (good) onRight();
  };
  return (
    <>
      <p className="deck-label">想一想</p>
      <p className="deck-big">{quiz.q}</p>
      <div className="deck-options">
        {quiz.options.map((option, i) => <button key={i} className={marks[i]} onClick={() => choose(i)}>{option}</button>)}
      </div>
      <p className="deck-small">{why}</p>
    </>
  );
}

function EndCard({ ok, usedIn, onSong }) {
  return (
    <>
      <p className="deck-label">{ok ? '完成' : '还差一点'}</p>
      <p className="deck-big">{ok ? '这节学完了' : '前面还有题没答对'}</p>
      <p className="deck-small">{ok ? '可以去弹一弹了。' : '往回翻，把题答对就完成了。'}</p>
      {ok && usedIn.length > 0 && <p className="deck-used">用得上这节的曲子：{usedIn.slice(0, 4).join('、')}{usedIn.length > 4 ? ` 等 ${usedIn.length} 首` : ''}</p>}
      {ok && onSong && <button className="deck-go" onClick={onSong}>去练这首歌 →</button>}
    </>
  );
}

const StudyDeck = forwardRef(function StudyDeck({ lesson, cards, saved, chordDiagram, figure, onSong, usedIn, onSound, onStop, onPage, onDone }, ref) {
  const total = cards.length + 1;
  const [page, setPage] = useState(() => Math.min(saved.card ?? 0, total - 1));
  const [right, setRight] = useState(() => new Set(saved.deckRight ?? []));
  const touchX = useRef(null);
  const item = cards[page];
  const blocked = Boolean(item?.quiz && !right.has(page));
  const finished = cards.every((card, i) => !card.quiz || right.has(i));

  const go = useCallback(next => {
    if (next < 0 || next >= total || (next > page && blocked)) return;
    setPage(next);
    onStop();
    onPage(next);
    if (cards[next]?.sound) onSound(cards[next].sound);
  }, [total, page, blocked, cards, onStop, onPage, onSound]);

  useImperativeHandle(ref, () => ({
    turn: step => go(page + step),
    replay: () => { if (item?.sound) { onStop(); onSound(item.sound); } },
  }), [go, page, item, onStop, onSound]);

  const atEnd = !item;
  useEffect(() => { if (atEnd && finished) onDone(); }, [atEnd, finished, onDone]);

  const markRight = () => {
    const next = new Set(right).add(page);
    setRight(next);
    saved.deckRight = [...next];
    onPage(page);
  };
  const touchEnd = event => {
    if (touchX.current === null) return;
    const dx = event.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) > 60) go(page + (dx < 0 ? 1 : -1));
  };

  return (
    <div className="deck">
      <header className="deck-head">
        <h2>{lesson.title}</h2>
        <span className="deck-keys"><kbd>空格</kbd> 重放 <kbd>回车</kbd> 下一页</span>
        <span>{page + 1} / {total}</span>
      </header>
      <div className="deck-bar">{Array.from({ length: total }, (_, i) => <i key={i} className={i <= page ? 'on' : undefined} />)}</div>
      <div className="deck-stage">
        <button className="deck-arrow" aria-label="上一页" disabled={page === 0} onClick={() => go(page - 1)}>‹</button>
        <section className="deck-card" aria-live="polite" onTouchStart={event => { touchX.current = event.touches[0].clientX; }} onTouchEnd={touchEnd}>
          {atEnd ? <EndCard ok={finished} usedIn={usedIn} onSong={onSong} />
            : item.quiz ? <Quiz key={page} quiz={item.quiz} onRight={markRight} />
              : (
                <div key={page} style={{ display: 'contents' }}>
                  {item.label && <p className="deck-label">{item.label}</p>}
                  <p className="deck-big">{item.big}</p>
                  {item.small && <p className="deck-small">{item.small}</p>}
                  <Visual item={item.visual} chordDiagram={chordDiagram} figure={figure} />
                  {item.sound && <button className="deck-replay" onClick={() => onSound(item.sound)}>▶ 再听一遍</button>}
                </div>
              )}
        </section>
        <button className="deck-arrow" aria-label="下一页" disabled={page === total - 1 || blocked} onClick={() => go(page + 1)}>›</button>
      </div>
    </div>
  );
});

let mounted = null;

/** study-view 换课前调用，把容器还给它。 */
export function closeDeck() {
  mounted?.unmount();
  mounted = null;
}

/** 返回 turn(step)，turn.replay() 重放当前页。键盘翻页由 study-view 调用。 */
export function mountDeck(container, { usedIn = [], ...props }) {
  closeDeck();
  const handle = { current: null };
  const root = createRoot(container);
  mounted = root;
  flushSync(() => root.render(<StudyDeck ref={handle} usedIn={usedIn} {...props} />));
  const turn = step => handle.current?.turn(step);
  turn.replay = () => handle.current?.replay();
  return turn;
}
