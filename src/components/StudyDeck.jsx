// 卡片式课程：只有左右翻页。进入带声音的页面自动播放一次。
import { Suspense, lazy, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState, forwardRef } from 'react';
import { layoutStaff, LINE_GAP, TOP, yOf } from '../staff-layout.js';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { chords } from '../lessons.js';
import { animation } from '../study-anim.js';
import { chordStrings, soundSteps, stepAt, syncTargets } from '../study-sync.js';

const Html = ({ className, html }) => <div className={className} style={className ? undefined : { display: 'contents' }} dangerouslySetInnerHTML={{ __html: html }} />;

function Seats({ seats, on = [], numbers, labels, sounding = [] }) {
  return (
    <div className="deck-seats">
      {seats.map((seat, i) => (
        <div key={i} className={`deck-seat${on.includes(i) ? ' on' : ''}${sounding.includes(i) ? ' playing' : ''}`}>
          {(numbers || labels) && <small>{labels?.[i] ?? i + 1}</small>}
          <b>{seat}</b>
        </div>
      ))}
    </div>
  );
}

/** 六线谱示意。marks: [[弦下标（0 = 最细）, 数字]]，lit: 高亮哪根弦 */
function Tab({ marks, lit, sounding = [] }) {
  const y = string => 16 + string * 22;
  return (
    <svg className="deck-tab" viewBox="0 0 520 142" role="img" aria-label="六线谱">
      {[0, 1, 2, 3, 4, 5].map(string => <line key={string} x1="10" x2="510" y1={y(string)} y2={y(string)} className={string === lit ? 'lit' : ''} />)}
      {marks.map(([string, fret], i) => (
        <g key={i} className={sounding.includes(i) ? 'playing' : undefined}><circle cx={260 + i * 60} cy={y(string)} r="15" /><text x={260 + i * 60} y={y(string) + 7}>{fret}</text></g>
      ))}
    </svg>
  );
}

const ART = import.meta.glob('../../assets/illustrations/*.svg', { eager: true, query: '?url', import: 'default' });
const artUrl = name => ART[`../../assets/illustrations/${name}.svg`];
const CREDITS = { 'palm-mute': 'Skimel, CC BY-SA 4.0', 'fingerstyle-hand': 'Mjchael, CC BY-SA 4.0' };
const artCredit = name => name.startsWith('cozy-') ? '' : (CREDITS[name] ?? 'Mjchael, CC BY-SA 3.0');

function Art({ name, caption }) {
  const credit = artCredit(name);
  return (
    <figure className="deck-art">
      <img src={artUrl(name)} alt={caption} />
      <figcaption>{caption}{credit && <><br />图：{credit} · Wikimedia Commons</>}</figcaption>
    </figure>
  );
}

/** 一根弦上数格子：全音跨两格，半音走一格 */
function Frets({ string, from, to, notes, ghosts = [], hops = [], sounding = [] }) {
  const cell = 58;
  const left = 56;
  const count = to - from + 1;
  const width = left + count * cell + 16;
  const center = fret => left + (fret - from + .5) * cell;
  return (
    <svg className="deck-frets" viewBox={`0 0 ${width} 172`} role="img" aria-label={`${string}上的音和距离`}>
      <text className="fret-string" x="26" y="101">{string.replace('第 ', '').replace(' 弦', '弦')}</text>
      <rect className="fret-wood" x={left} y="72" width={count * cell} height="50" rx="3" />
      {Array.from({ length: count + 1 }, (_, i) => <rect key={i} className="fret-wire" x={left + i * cell - 2} y="70" width="4" height="54" rx="2" />)}
      <line className="fret-line" x1={left} x2={left + count * cell} y1="97" y2="97" />
      {Array.from({ length: count }, (_, i) => <text key={i} className="fret-number" x={center(from + i)} y="148">{from + i}</text>)}
      <text className="fret-number" x="26" y="148">品</text>
      {hops.map(([a, b]) => {
        const whole = b - a === 2;
        const middle = (center(a) + center(b)) / 2;
        return (
          <g key={a} className={whole ? 'fret-hop whole' : 'fret-hop half'}>
            <path d={`M${center(a)} 74 Q${middle} ${whole ? 22 : 40} ${center(b)} 74`} />
            <text x={middle} y={whole ? 34 : 44}>{whole ? '全' : '半'}</text>
          </g>
        );
      })}
      {ghosts.map(([fret, label]) => <text key={fret} className="fret-ghost" x={center(fret)} y="102">{label}</text>)}
      {notes.map(([fret, label], i) => (
        <g key={fret} className={sounding.includes(i) ? 'playing' : undefined}><circle className="fret-note" cx={center(fret)} cy="97" r="18" /><text className="fret-label" x={center(fret)} y="103">{label}</text></g>
      ))}
    </svg>
  );
}

/** 六根弦 × 几个品的音阶图（把位）。dots: [[弦 1–6, 品, 音名]]，音名等于 root 的画成根音 */
function Box({ from, to, dots, root, sounding = [] }) {
  const cell = 64;
  const left = 50;
  const top = 26;
  const gap = 24;
  const count = to - from + 1;
  const width = left + count * cell + 16;
  const center = fret => left + (fret - from + .5) * cell;
  const y = string => top + (string - 1) * gap;
  return (
    <svg className="deck-frets deck-box" viewBox={`0 0 ${width} ${top + 5 * gap + 52}`} role="img" aria-label={`第 ${from} 到 ${to} 品的音阶把位`}>
      <rect className="fret-wood" x={left} y={top - 12} width={count * cell} height={5 * gap + 24} rx="3" />
      {Array.from({ length: count + 1 }, (_, i) => <rect key={i} className="fret-wire" x={left + i * cell - 2} y={top - 14} width="4" height={5 * gap + 28} rx="2" />)}
      {[1, 2, 3, 4, 5, 6].map(string => (
        <g key={string}>
          <line className="fret-line" x1={left} x2={left + count * cell} y1={y(string)} y2={y(string)} style={{ strokeWidth: 1 + string * .35 }} />
          <text className="fret-string" x="26" y={y(string) + 5}>{string}</text>
        </g>
      ))}
      {Array.from({ length: count }, (_, i) => <text key={i} className="fret-number" x={center(from + i)} y={top + 5 * gap + 40}>{from + i}</text>)}
      <text className="fret-number" x="26" y={top + 5 * gap + 40}>品</text>
      {dots.map(([string, fret, label], i) => (
        <g key={i} className={`${label === root ? 'box-root' : ''}${sounding.includes(i) ? ' playing' : ''}`}>
          <circle className="fret-note" cx={center(fret)} cy={y(string)} r="11" />
          <text className="fret-label" x={center(fret)} y={y(string) + 5}>{label}</text>
        </g>
      ))}
    </svg>
  );
}

/** 一排旋钮。knobs: [[名字, 0–10 的位置, 小字说明]]，on 是这页要看的旋钮 */
function Knobs({ knobs, on = [] }) {
  return (
    <div className="deck-knobs">
      {knobs.map(([name, value, note], i) => {
        const angle = -135 + value * 27; // 0 在左下，10 在右下，5 正好朝上（12 点）
        return (
          <figure key={name} className={`deck-knob${on.includes(i) ? ' on' : ''}`}>
            <svg viewBox="0 0 80 80" aria-hidden="true">
              {Array.from({ length: 11 }, (_, tick) => {
                const a = (-135 + tick * 27) * Math.PI / 180;
                return <line key={tick} x1={40 + Math.sin(a) * 33} y1={40 - Math.cos(a) * 33} x2={40 + Math.sin(a) * 37} y2={40 - Math.cos(a) * 37} />;
              })}
              <circle cx="40" cy="40" r="26" />
              <line className="pointer" x1="40" y1="40" x2={40 + Math.sin(angle * Math.PI / 180) * 21} y2={40 - Math.cos(angle * Math.PI / 180) * 21} />
            </svg>
            <figcaption><b>{name}</b><span>{value}</span>{note && <small>{note}</small>}</figcaption>
          </figure>
        );
      })}
    </div>
  );
}

/** 效果器链：一串方块加箭头，on 高亮其中几块 */
function Chain({ chain, on = [], labels }) {
  return (
    <div className="deck-chain">
      {chain.map((name, i) => (
        <div key={i} className="deck-chain-step">
          {i > 0 && <span className="arrow">→</span>}
          <div className={`deck-chain-box${on.includes(i) ? ' on' : ''}`}><b>{name}</b>{labels?.[i] && <small>{labels[i]}</small>}</div>
        </div>
      ))}
    </div>
  );
}

function ChordSheet({ name, chordDiagram, midis }) {
  const box = useRef(null);
  const key = midis.join();
  useEffect(() => {
    const lit = chords[name] ? chordStrings(chords[name].frets, midis) : [];
    for (const group of box.current.querySelectorAll('[data-string]')) group.classList.toggle('playing', lit.includes(Number(group.dataset.string)));
  }, [name, key]); // eslint-disable-line react-hooks/exhaustive-deps
  return <div ref={box} className="deck-chord" dangerouslySetInnerHTML={{ __html: chordDiagram(name, true) }} />;
}

// Remotion 比较大，只有翻到带指板动画的页才加载
const NeckFilm = lazy(() => import('./NeckFilm.jsx'));
const FILM_BPM = 72;

// 五线谱：排版在 staff-layout.js 里算，这里只画。sounding 是第几个发声的音（休止不算）
function Staff({ sig = 0, time, notes, sounding = [] }) {
  // 调号叫 sig 不叫 key：key 是 React 的保留属性，传不进组件
  const { keySig: marks, timeX, items, width, height } = layoutStaff({ key: sig, time, notes });
  const lines = [0, 1, 2, 3, 4].map(i => TOP + i * LINE_GAP);
  const bottom = TOP + 4 * LINE_GAP;
  return (
    <svg className="deck-staff" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="五线谱">
      {lines.map(y => <line key={y} className="staff-line" x1="4" x2={width - 4} y1={y} y2={y} />)}
      {/* 高音谱号画成路径，不靠字体：螺旋的中心绕在第二线 G 上 */}
      <g transform={`translate(0 ${TOP - 40})`}>
        <path className="staff-clef" d="M15 95 C14 102 25 102 24 94 L22 30 C21 18 32 18 31 30 C30 40 14 50 12 62 C10 76 20 84 28 82 C38 79 36 64 26 64 C18 64 17 74 24 75" />
        <circle className="staff-ink" cx="17.5" cy="96" r="3.2" />
        <text className="staff-eight" x="16" y="114">8</text>
      </g>
      {marks.map((mark, i) => <text key={i} className="staff-acc" x={mark.x} y={yOf(mark.step) + 5}>{mark.glyph}</text>)}
      {time && <g className="staff-time"><text x={timeX} y={TOP + 17}>{time.split('/')[0]}</text><text x={timeX} y={TOP + 37}>{time.split('/')[1]}</text></g>}
      {items.map((item, i) => {
        if (item.kind === 'bar') return <line key={i} className="staff-bar" x1={item.x} x2={item.x} y1={TOP} y2={bottom} />;
        if (item.kind === 'rest') {
          const mid = TOP + 2 * LINE_GAP;
          if (item.dur[0] === 'w') return <rect key={i} className="staff-ink" x={item.x - 7} y={TOP + LINE_GAP} width="14" height="5" />;
          if (item.dur[0] === 'h') return <rect key={i} className="staff-ink" x={item.x - 7} y={mid - 5} width="14" height="5" />;
          if (item.dur[0] === 'e') return <g key={i} className="staff-ink"><circle cx={item.x - 3} cy={mid - 6} r="3" /><path className="staff-stroke" d={`M${item.x - 3} ${mid - 4} L${item.x + 4} ${mid - 7} L${item.x - 1} ${mid + 10}`} /></g>;
          return <path key={i} className="staff-stroke staff-rest" d={`M${item.x - 3} ${mid - 14} L${item.x + 4} ${mid - 6} L${item.x - 3} ${mid + 1} L${item.x + 4} ${mid + 8} C${item.x - 4} ${mid + 6} ${item.x - 4} ${mid + 14} ${item.x + 2} ${mid + 16}`} />;
        }
        const y = yOf(item.step);
        const hollow = item.dur[0] === 'w' || item.dur[0] === 'h';
        const stemX = item.up ? item.x + 6 : item.x - 6;
        const stemEnd = item.up ? y - 34 : y + 34;
        return (
          <g key={i} className={`staff-note${sounding.includes(item.index) ? ' playing' : ''}`}>
            {item.ledgers.map(step => <line key={step} className="staff-line" x1={item.x - 11} x2={item.x + 11} y1={yOf(step)} y2={yOf(step)} />)}
            {item.accidental && <text className="staff-acc" x={item.x - 22} y={y + 5}>{item.accidental}</text>}
            <ellipse className={hollow ? 'staff-head hollow' : 'staff-head'} cx={item.x} cy={y} rx="6.5" ry="4.8" transform={`rotate(-20 ${item.x} ${y})`} />
            {item.dur[0] !== 'w' && <line className="staff-stem" x1={stemX} x2={stemX} y1={y} y2={stemEnd} />}
            {item.dur[0] === 'e' && <path className="staff-stroke" d={item.up ? `M${stemX} ${stemEnd} q10 10 6 22` : `M${stemX} ${stemEnd} q10 -10 6 -22`} />}
            {item.dur.endsWith('.') && <circle className="staff-ink" cx={item.x + 11} cy={(item.step % 2 === 0) ? y - 5 : y} r="2" />}
          </g>
        );
      })}
    </svg>
  );
}

function Visual({ item, chordDiagram, figure, sounding, midis, sound, clock }) {
  if (!item) return null;
  if (item.film && sound) return <Suspense fallback={<div className="deck-film" />}><NeckFilm sound={sound} bpm={FILM_BPM} clock={clock} /></Suspense>;
  if (item.seats) return <Seats {...item} sounding={sounding} />;
  if (item.frets) return <Frets {...item.frets} sounding={sounding} />;
  if (item.box) return <Box {...item.box} sounding={sounding} />;
  if (item.staff) return <Staff {...item.staff} sounding={sounding} />;
  if (item.knobs) return <Knobs knobs={item.knobs} on={item.on} />;
  if (item.chain) return <Chain chain={item.chain} on={item.on} labels={item.labels} />;
  if (item.tab) return <Tab marks={item.tab} lit={item.lit} sounding={sounding} />;
  if (item.chord) return <ChordSheet name={item.chord} chordDiagram={chordDiagram} midis={midis} />;
  if (item.fig) return <Html className="deck-fig" html={figure(item.fig)} />;
  if (item.art) return <Art name={item.art} caption={item.caption} />;
  if (item.anim) return <Html html={animation(item.anim)} />;
  return null;
}

function Quiz({ quiz, sound, onReplay, onRight }) {
  const [marks, setMarks] = useState({});
  const [why, setWhy] = useState('');
  const choose = i => {
    const good = i === quiz.answer;
    setMarks(current => ({ ...current, [i]: good ? 'right' : 'wrong' }));
    setWhy(good ? quiz.why : sound ? '再听一遍，再选一次。' : '再选一次。');
    if (good) onRight();
  };
  return (
    <>
      <p className="deck-label">想一想</p>
      <p className="deck-big">{quiz.q}</p>
      {sound && <button className="deck-replay" onClick={onReplay}>▶ 再听一遍</button>}
      <div className="deck-options">
        {quiz.options.map((option, i) => <button key={i} className={marks[i]} onClick={() => choose(i)}>{option}</button>)}
      </div>
      <p className="deck-small">{why}</p>
    </>
  );
}

/** 课前回忆：先自己想，再看答案。答错不拦路，只是让这题早点再出现。 */
function WarmupCard({ item, index, total, onAnswered, onSkip }) {
  const [picked, setPicked] = useState(null);
  const { quiz } = item;
  const answered = picked !== null;
  const choose = i => {
    if (answered) return;
    setPicked(i);
    onAnswered(i === quiz.answer);
  };
  const mark = i => !answered ? undefined : i === quiz.answer ? 'right' : i === picked ? 'wrong' : undefined;
  return (
    <>
      <p className="deck-label">先想一想 · {index + 1}/{total} · 来自《{item.title}》</p>
      <p className="deck-big">{quiz.q}</p>
      <div className="deck-options">
        {quiz.options.map((option, i) => <button key={i} className={mark(i)} onClick={() => choose(i)}>{option}</button>)}
      </div>
      <p className="deck-small">{!answered ? '想不起来也没关系，猜一个。' : picked === quiz.answer ? quiz.why : `正确答案：${quiz.options[quiz.answer]}。${quiz.why}`}</p>
      {!answered && <button className="deck-skip" onClick={onSkip}>今天跳过</button>}
    </>
  );
}

function EndCard({ ok, usedIn, onSong, task, next, onNext, practice, onPractice }) {
  return (
    <>
      <p className="deck-label">{ok ? '完成' : '还差一点'}</p>
      <p className="deck-big">{ok ? '这节学完了' : '前面还有题没答对'}</p>
      <p className="deck-small">{ok ? '可以去弹一弹了。' : '往回翻，把题答对就完成了。'}</p>
      {ok && <div className="deck-task"><b>今天的小挑战</b><span>{task}</span><small>过几天这里会再考你一题。隔天短练，比一次练很久记得牢。</small></div>}
      {ok && usedIn.length > 0 && <p className="deck-used">用得上这节的曲子：{usedIn.slice(0, 4).join('、')}{usedIn.length > 4 ? ` 等 ${usedIn.length} 首` : ''}</p>}
      {ok && (next || onSong || practice) && (
        <div className="deck-end-actions">
          {next && <button className="deck-go" onClick={onNext}>下一节：{next.no} {next.title} →</button>}
          {practice && <button className="deck-go deck-go-alt" onClick={onPractice}>去「{practice.label}」练一练</button>}
          {onSong && <button className={next ? 'deck-go deck-go-alt' : 'deck-go'} onClick={onSong}>去练这首歌</button>}
        </div>
      )}
    </>
  );
}

const StudyDeck = forwardRef(function StudyDeck({ lesson, cards, saved, chordDiagram, figure, onSong, usedIn, task, next, onNext, practice, onPractice, warmups, onReviewed, onSound, onStop, onPage, onDone }, ref) {
  const total = cards.length + 1;
  const [page, setPage] = useState(() => Math.min(saved.card ?? 0, total - 1));
  // 已经通过的课，测验都算答对：课里后来加了页，存档里按页码记的答题记录会错位
  const [right, setRight] = useState(() => new Set(saved.passed ? cards.flatMap((card, i) => card.quiz ? [i] : []) : saved.deckRight ?? []));
  const [warmIndex, setWarmIndex] = useState(0);
  const [warmAnswered, setWarmAnswered] = useState(false);
  const warming = warmIndex < warmups.length;
  const [step, setStep] = useState(-1);
  const playback = useRef(0);
  // 示范音当前弹到第几拍，给指板动画逐帧对齐用（不走 React 状态，免得每帧重渲染整张卡片）
  const clock = useMemo(() => {
    const listeners = new Set();
    return { emit: beat => listeners.forEach(fn => fn(beat)), subscribe: fn => { listeners.add(fn); return () => listeners.delete(fn); } };
  }, []);
  const touchX = useRef(null);
  const item = cards[page];
  const steps = useMemo(() => item?.sound ? soundSteps(item.sound) : [], [item]);

  const play = useCallback(card => {
    const run = ++playback.current;
    const timeline = soundSteps(card.sound);
    setStep(-1);
    onSound(card.sound, {
      onFrame: beat => { if (run === playback.current) { setStep(stepAt(timeline, beat)); clock.emit(beat); } },
      onEnd: () => { if (run === playback.current) { setStep(-1); clock.emit(null); } },
    });
  }, [onSound, clock]);
  const halt = useCallback(() => {
    playback.current++;
    setStep(-1);
    clock.emit(null);
    onStop();
  }, [onStop, clock]);
  const blocked = Boolean(item?.quiz && !right.has(page));
  const finished = cards.every((card, i) => !card.quiz || right.has(i));

  const nextWarmup = useCallback(() => {
    setWarmAnswered(false);
    setWarmIndex(warmIndex + 1);
    if (warmIndex + 1 === warmups.length && cards[page]?.sound) play(cards[page]);
  }, [warmIndex, warmups.length, cards, page, play]);

  const go = useCallback(next => {
    if (next < 0 || next >= total || (next > page && blocked)) return;
    setPage(next);
    halt();
    onPage(next);
    if (cards[next]?.sound) play(cards[next]);
  }, [total, page, blocked, cards, halt, onPage, play]);

  useImperativeHandle(ref, () => ({
    turn: step => {
      if (!warming && !item) return;
      if (!warming) go(page + step);
      else if (step > 0 && warmAnswered) nextWarmup();
    },
    replay: () => { if (!warming && item?.sound) { halt(); play(item); } },
  }), [go, page, item, halt, play, warming, warmAnswered, nextWarmup]);

  const atEnd = !item && !warming;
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
        <h2>{lesson.no && <b className="lesson-no">{lesson.no}</b>}{lesson.title}</h2>
        <span className="deck-keys">{!warming && item?.sound ? <><kbd>空格</kbd> 重放 </> : null}<kbd>回车</kbd> 下一页</span>
        <span>{warming ? '课前回忆' : `${page + 1} / ${total}`}</span>
      </header>
      <div className="deck-bar">{Array.from({ length: total }, (_, i) => <i key={i} className={i <= page ? 'on' : undefined} />)}</div>
      <div className="deck-stage">
        <button className="deck-arrow" aria-label="上一页" disabled={warming || page === 0} onClick={() => go(page - 1)}>‹</button>
        <section className="deck-card" aria-live="polite" onTouchStart={event => { touchX.current = event.touches[0].clientX; }} onTouchEnd={touchEnd}>
          {warming ? <WarmupCard key={warmIndex} item={warmups[warmIndex]} index={warmIndex} total={warmups.length} onSkip={nextWarmup} onAnswered={correct => { onReviewed(warmups[warmIndex].lessonId, correct); setWarmAnswered(true); }} />
            : atEnd ? <EndCard ok={finished} usedIn={usedIn} onSong={onSong} task={task} next={next} onNext={onNext} practice={practice} onPractice={onPractice} />
            : item.quiz ? <Quiz key={page} quiz={item.quiz} sound={item.sound} onReplay={() => { halt(); play(item); }} onRight={markRight} />
              : (
                <div key={page} style={{ display: 'contents' }}>
                  {item.label && <p className="deck-label">{item.label}</p>}
                  <p className="deck-big">{item.big}</p>
                  {item.small && <p className="deck-small">{item.small}</p>}
                  <Visual item={item.visual} chordDiagram={chordDiagram} figure={figure} sounding={syncTargets(item, step)} midis={steps[step]?.midis ?? []} sound={item.sound} clock={clock} />
                  {item.sound && <button className="deck-replay" onClick={() => { halt(); play(item); }}>▶ 再听一遍</button>}
                </div>
              )}
        </section>
        <button className="deck-arrow" aria-label="下一页" disabled={warming ? !warmAnswered : atEnd ? !(finished && next) : page === total - 1 || blocked} onClick={() => warming ? nextWarmup() : atEnd ? onNext() : go(page + 1)}>›</button>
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
export function mountDeck(container, { usedIn = [], warmups = [], ...props }) {
  closeDeck();
  const handle = { current: null };
  const root = createRoot(container);
  mounted = root;
  flushSync(() => root.render(<StudyDeck ref={handle} usedIn={usedIn} warmups={warmups} {...props} />));
  const turn = step => handle.current?.turn(step);
  turn.replay = () => handle.current?.replay();
  return turn;
}
