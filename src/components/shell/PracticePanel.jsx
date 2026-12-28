import { TEMPO_MIN, TEMPO_MAX } from '../../tempo.js';
import { StudioSelect } from '../StudioSelect.jsx';
import { useState, useRef, useLayoutEffect } from 'react';
import { Choices, Picker } from '../Controls.jsx';
import { Html, Icon } from '../Icon.jsx';
import { songPitch, capoLabel } from '../../song-pitch.js';
import { actions, useUi } from '../ui-store.js';

const Progress = ({ id, label, percent, overtime }) => (
  <div id={id} className={`progress ribbon${overtime ? ' overtime' : ''}`} role="progressbar" aria-label={label} aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.floor(percent)}>
    <div className="progress-bar" style={{ width: `${percent}%` }} />
  </div>
);

function SongPitch({ panel }) {
  const { original, fret, key } = songPitch(panel.song, panel.capo);
  return (
    <div className="song-pitch" title={`原谱 · ${panel.song?.key ? panel.song.key + ' 调 · ' : ''}${capoLabel(original)}`}>
      <strong>{key ? `${key} 调` : '调性未标'}</strong>
      <StudioSelect id="capo" label="变调夹" value={fret} onChange={value => actions.capo(Number(value) - original)}
        options={Array.from({ length: Math.max(12, fret) + 1 }, (_, i) =>
          [i, capoLabel(i) + (i === original && fret !== original ? '（原谱）' : '')])} />
    </div>
  );
}

function SongVersion({ versions }) {
  const { current, items, onPick } = versions;
  const selected = items.find(song => song.id === current);
  const options = items.map(song => {
    const duplicate = items.some(other => other.id !== song.id && other.version === song.version);
    const name = duplicate ? song.title.split(' · ').slice(1).join(' · ') || song.title
      : song.version + (song.track === 'finger' ? '指弹' : '');
    return [song.id, `${name} · ${song.tier} 星${song.locked ? ' · 未解锁' : ''}`, song.locked];
  });
  if (items.length <= 3 && new Set(items.map(song => song.version)).size === items.length) {
    return <div id="songVersion" className="practice-options" role="group" aria-label="切换曲谱版本">
      {items.map((song, i) => <button key={song.id} disabled={song.locked} title={song.reference ? song.skill : options[i][1]}
        aria-pressed={song.id === current} onClick={() => onPick(song.id)}>{song.version}</button>)}
    </div>;
  }
  return <StudioSelect id="songVersion" label="切换曲谱版本" value={current}
    displayValue={`版本 · ${selected.version}`} options={options} onChange={onPick} />;
}

function Heading() {
  const [focused, setFocused] = useState(false);
  const panel = useUi('panel');
  const pill = useUi('pill');
  const clock = useUi('clock');
  return (
    <>
      <div className="heading">
        <button id="practiceFocus" aria-label="专注练习" aria-pressed={focused} title="收起或展开课程侧栏 (V)" onClick={() => setFocused(!focused)}>
          <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <rect x="2" y="3" width="16" height="14" rx="2" /><path d="M7 3v14" />
          </svg>{focused ? '展开课程' : '专注'}
        </button>
        <div className="practice-title">
          <p id="index" className="eyebrow">{pill && <Html html={pill} />}</p>
          <h2 id="title" title={panel?.title}>{panel?.chord?.preset?.title ?? panel?.title}</h2>
          {(panel?.songVersions || panel?.capoVisible) && (
            <div className="song-controls">
              {panel.songVersions && <SongVersion versions={panel.songVersions} />}
              {panel.capoVisible && <SongPitch panel={panel} />}
            </div>
          )}
        </div>
        <BeatDots />
        <div className="clock">
          <output id="timer">{clock?.timer}</output>
          <small id="timerLabel">{clock?.label}</small>
        </div>
      </div>
      <Progress id="ribbon" label="本项已练时间" percent={clock?.percent ?? 0} overtime={clock?.overtime} />
    </>
  );
}

function ScorePosition() {
  const panel = useUi('panel');
  const position = useUi('position');
  if (!panel?.section) return null;
  return (
    <div id="scorePosition" className="score-position">
      <span id="scorePositionText">{position?.text}</span>
      <Progress id="scoreProgress" label="曲谱位置" percent={position?.percent ?? 0} />
    </div>
  );
}

function EarQuiz() {
  const ear = useUi('ear');
  if (!ear) return null;
  return (
    <div className="ear-quiz">
      <h3>{ear.title}</h3>
      {ear.svg && <Html html={ear.svg} />}
      {ear.note && <p>{ear.note}</p>}
      <div className="ear-answers" style={{ '--ear-options': ear.columns }}>
        {ear.notes.map(note => (
          <button key={note.pc} className={`btn btn-outline-light ${note.mark}`} disabled={ear.locked} onClick={() => actions.earAnswer(note.pc)}>
            {note.name}<small>{note.solfege}</small>
          </button>
        ))}
      </div>
      <p role="status">{ear.feedback}</p>
      <div className="choices ear-actions">
        <button className="btn btn-outline-light" disabled={!ear.canReplay} onClick={actions.earReplay}>{ear.replayLabel}</button>
        {ear.functional && <button className="btn btn-outline-light" disabled={!ear.canNote} onClick={actions.earNote}>只听这个音</button>}
        <button className="btn btn-warning" disabled={!ear.canNext} onClick={actions.earNext}>下一题 <kbd>Enter</kbd></button>
      </div>
      <small>本次 {ear.correct} / {ear.attempted}</small>
    </div>
  );
}

function BeatDots() {
  const panel = useUi('panel');
  const beat = useUi('beat');
  return (
    <div id="beat" hidden={panel?.beatHidden}>
      {beat && Array.from({ length: beat.beats }, (_, i) => <span key={i} className={beat.count === i ? 'lit' : ''}>{i + 1}</span>)}
    </div>
  );
}

function TimingMeter() {
  const meter = useUi('meter');
  if (!meter) return null;
  const { recent, last } = meter;
  const tail = recent.slice(-8);
  const mean = tail.length ? tail.reduce((a, b) => a + Math.abs(b), 0) / tail.length : null;
  const bias = tail.length ? tail.reduce((a, b) => a + b, 0) / tail.length : 0;
  const grade = value => value <= 30 ? 'good' : value <= 60 ? 'ok' : 'bad';
  return (
    <div id="timingMeter" className="timing-meter">
      <span className="tm-label">抢</span>
      <div className="tm-track">
        <i className="tm-zone" /><i className="tm-center" />
        {recent.map((ms, i) => <i key={i} className={`tm-dot ${grade(Math.abs(ms))}`} style={{ left: `${50 + Math.max(-1, Math.min(1, ms / 120)) * 50}%`, opacity: 0.25 + 0.75 * (i + 1) / recent.length }} />)}
      </div>
      <span className="tm-label">拖</span>
      <span className={`tm-stat ${mean === null ? '' : grade(mean)}`}>{mean === null ? '— ms' : `±${Math.round(mean)} ms`}</span>
      {mean !== null && Math.abs(bias) >= 15 && <span className="tm-bias"><Icon name={bias < 0 ? 'up' : 'down'} size={13} />{bias < 0 ? '偏快' : '偏慢'}</span>}
      {last && <span className={`tm-cycle ${last.clean ? 'good' : 'bad'}`}><Icon name={last.clean ? 'check' : 'x'} size={14} />{last.inTolerance}/{last.expected}</span>}
      <button className="btn btn-sm btn-outline-light" title="弹 8 下对齐节拍器，测出设备延迟" onClick={actions.calibrate}><Icon name="timer" size={13} /> 校准</button>
    </div>
  );
}

function OptionButtons({ id, name, value, options, onChange, hidden }) {
  return <div id={id} className="practice-options" role="group" aria-label={name} hidden={hidden}>
    <span>{name}</span>
    {options.map(([key, label]) => <button type="button" key={key} aria-pressed={key === value}
      onClick={() => { if (key !== value) onChange(key); }}>{label}</button>)}
  </div>;
}

const TONES = [['nylon', '尼龙弦'], ['steel', '钢弦']];
const ACCOMPANIMENT = [['off', '关闭伴奏'], ['strum', '扫弦伴奏'], ['arp', '分解伴奏']];

// 主行只留每次都要用的：开始、重来、示范声、循环方式。音色、变调夹、提示、伴奏和麦克风收进「更多设置」，展开状态会记住。
const MORE_KEY = 'fretly-console-more';
const readMore = () => { try { return localStorage.getItem(MORE_KEY) === '1'; } catch { return false; } };

function Console() {
  const p = useUi('panel');
  const playLabel = useUi('playLabel');
  const micOn = useUi('micOn');
  const [more, setMore] = useState(readMore);
  if (!p) return null;
  const toggleMore = () => {
    try { localStorage.setItem(MORE_KEY, more ? '0' : '1'); } catch { /* 存不了也照常展开 */ }
    setMore(!more);
  };
  return (
    <div className={`console${more ? ' console-open' : ''}`}>
      <div className="transport">
        <button id="play" className="btn btn-warning" aria-keyshortcuts="Space" onClick={actions.play}>{playLabel === '暂停' ? <span aria-hidden="true">Ⅱ</span> : <Icon name="play" size={16} />}{playLabel} <kbd>Space</kbd></button>
        <button id="restart" className="btn btn-outline-light" hidden={p.restartHidden} onClick={actions.restart}>重来 <kbd>R</kbd></button>
        <button id="demo" title="示范声 (D)" aria-keyshortcuts="D" className="btn btn-outline-light" aria-pressed={p.demoOn} hidden={p.demoHidden || !p.hasDemo} disabled={!p.hasDemo} onClick={actions.demo}>示范声{p.demoOn ? '开' : '关'} <kbd>D</kbd></button>
        <div id="songMode" role="group" aria-label="播放方式" title="切换循环与连续播放 (L)" hidden={!p.section}>
          <button id="melodyToggle" className="btn btn-outline-light" aria-pressed={p.melodyOn} hidden={!p.hasMelody} onClick={actions.melodyToggle}>主旋律{p.melodyOn ? '开' : '关'}</button>
          <button id="loop" className="btn btn-outline-light" aria-pressed={p.loop} onClick={actions.loop}>循环选段</button>
          <button id="advance" className="btn btn-outline-light" aria-pressed={!p.loop} onClick={actions.advance}>连续播放</button>
        </div>
        <button id="micToggle" className="btn btn-outline-light" aria-pressed={Boolean(micOn)} hidden={(p.listening || p.free) && !micOn}
          onClick={actions.micToggle}><Icon name="sing" size={15} /> {micOn ? '停止听音' : '听我弹'}</button>
        {p.free && <button className="btn btn-outline-light" onClick={actions.library}>换首歌</button>}
        <button id="consoleMore" hidden={p.free} type="button" className="btn btn-outline-light console-more" aria-expanded={more}
          aria-controls="consoleExtra" onClick={toggleMore}>{more ? '收起设置 ▴' : '设置 ▾'}</button>
      </div>
      <div id="consoleExtra" className="console-extra" hidden={!more || p.free}>
        {p.section && p.hasChords && (
          <OptionButtons id="songAccompaniment" name="伴奏" value={p.accompaniment} options={ACCOMPANIMENT} onChange={actions.songAccompaniment} />
        )}
        <OptionButtons id="guitarTone" name="音色" value={p.tone} options={TONES} onChange={actions.guitarTone} />
        <OptionButtons id="hints" name="提示" value={String(p.hint)} options={p.hints.map((text, i) => [String(i), text])} onChange={value => actions.hint(Number(value))} hidden={p.hintHidden} />
      </div>
    </div>
  );
}

function Ladder() {
  const [help, setHelp] = useState(false);
  const p = useUi('panel');
  const ladder = useUi('ladder');
  if (!ladder || p?.listening) return null;
  return (
    <div id="ladder" className="ladder" aria-label="速度阶梯">
      <span id="ladderTitle" className={`ladder-best${ladder.best ? ' has-record' : ''}`} title={ladder.best ? `干净纪录 ${ladder.best} BPM` : '还没有干净纪录'}>
        <Icon name="trophy" size={16} /><b>{ladder.best || '—'}</b><small>BPM</small>
      </span>
      <div className="ladder-dots" id="ladderDots" aria-hidden="true">{[0, 1, 2].map(i => <i key={i} className={i < ladder.streak ? 'on' : ''} />)}</div>
      <span className="ladder-ask">这一遍弹得怎么样？</span>
      <button id="cleanRep" className="btn btn-success" title="这一遍弹干净了 (J)" onClick={actions.cleanRep}><Icon name="check" size={16} />干净 <kbd>J</kbd></button>
      <button id="missRep" className="btn btn-outline-light" title="这一遍有失误 (K)" onClick={actions.missRep}><Icon name="x" size={16} />失误 <kbd>K</kbd></button>
      {ladder.suggest && <button id="ladderSuggest" className="btn btn-outline-warning" onClick={actions.ladderSuggest}><Icon name={ladder.suggest > ladder.bpm ? 'up' : 'down'} size={14} /> {ladder.suggest}</button>}
      <button className="ladder-help" id="ladderNote" type="button" aria-label="速度阶梯说明" aria-expanded={help} aria-controls="ladderDetails"
        onClick={() => setHelp(!help)}><Icon name="help" size={18} /></button>
      <small id="ladderDetails" hidden={!help}>{ladder.note}</small>
    </div>
  );
}

function SectionBar() {
  const p = useUi('panel');
  const s = p?.section;
  const strip = useRef(null);
  useLayoutEffect(() => {
    const rail = strip.current;
    const active = rail?.querySelector('[aria-current]');
    if (!active) return;
    const offset = active.getBoundingClientRect().left - rail.getBoundingClientRect().left;
    if (offset < 0 || offset + active.offsetWidth > rail.clientWidth) {
      rail.scrollLeft += offset - (rail.clientWidth - active.offsetWidth) / 2;
    }
  }, [s?.now, p?.title]);
  if (!s) return null;
  return (
    <div id="barsWrap" className="control section-bar">
      <button className="whole-song" aria-pressed={s.all} onClick={s.selectAll}>全曲</button>
      <button id="prevSection" type="button" className="section-nav" aria-label="上一段" title="上一段 ([)" disabled={s.prevDisabled} onClick={s.prev}>‹</button>
      <div className="section-now">
        <strong id="sectionNow">{s.now}</strong>
        <small id="sectionNote">{s.note}</small>
      </div>
      <button id="nextSection" type="button" className="section-nav" aria-label="下一段" title="下一段 (])" disabled={s.nextDisabled} onClick={s.next}>›</button>
      <div ref={strip} id="sections" className="section-pills" aria-label="全部段落">
        {s.pills.map((pill, i) => (
          <button key={i} type="button" className={`section-pill${pill.selected ? ' in-range' : ''}${pill.done ? ' done' : ''}${pill.current ? ' current' : ''}`} disabled={pill.disabled} title={pill.title} aria-label={pill.title} aria-current={pill.current ? 'true' : undefined} onClick={pill.go}>{i + 1}</button>
        ))}
      </div>
      <button id="barsMore" type="button" className="btn btn-sm btn-link" aria-expanded={s.barsOpen} onClick={s.toggleBars}>{s.barsOpen ? '收起' : '选小节'}</button>
      <button id="masterSection" className="btn btn-sm btn-warning" disabled={s.masterDisabled} onClick={actions.masterSection}>{s.masterLabel}</button>
      <Choices id="bars" className="choices bar-picks" label="当前段小节" data={s.bars} hidden={!s.barsOpen} />
    </div>
  );
}

function EarStages() {
  const data = useUi('earStages');
  if (!data) return null;
  return (
    <div id="earStagesWrap" className="control">
      <Choices id="earModes" label="听音模式" data={data.modes} />
      <Choices key={data.mode} id="earStages" data={data.stages} collapseLocked />
      <small id="earStageNote" title="最近 40 题正确率 ≥ 90% 进入下一阶段">{data.note}</small>
    </div>
  );
}

function ChordSongShelf({ chord }) {
  const [tab, setTab] = useState(chord.hand);
  const selected = chord.preset;
  const [category, setCategory] = useState(selected?.category ?? 'pop');
  const list = chord.songs.filter(song => song.hand === tab && song.category === category);
  return (
    <section className="chord-shelf" aria-label="选歌练伴奏">
      <div className="chord-shelf-head">
        <strong>选歌练伴奏</strong>
        <div role="group" aria-label="伴奏方式">
          {['arp', 'strum'].map(mode => (
            <button key={mode} type="button" aria-pressed={tab === mode} onClick={() => setTab(mode)}>
              {mode === 'arp' ? '分解' : '扫弦'}
            </button>
          ))}
        </div>
        <div role="group" aria-label="歌曲分类">
          <button aria-pressed={category === 'pop'} onClick={() => setCategory('pop')}>华语流行</button>
          <button aria-pressed={category === 'basic'} onClick={() => setCategory('basic')}>基础练习</button>
        </div>
        <small>通用和弦循环 · 每小节一个和弦 · BPM 为建议起练速度</small>
      </div>
      <div className="chord-song-list">
        {list.map(song => {
          const chosen = selected?.id === song.id;
          return (
            <button type="button" key={song.id} aria-pressed={chosen} onClick={() => chord.chooseSong(song)}>
              <span><b>{song.title}</b><em>{song.bpm} BPM</em></span>
              {song.artist && <small>{song.artist}</small>}
              <span className="chord-cycle">{song.chords.join(' ')}</span>
              <span>{song.meter}/4 · {song.pattern.replace(/^分解 · /, '')}</span>
              <span className="chord-strokes">{song.strokes}</span>
            </button>
          );
        })}
      </div>
      {chord.openReference && list.includes(selected) && <button className="chord-link" onClick={chord.openReference}>{selected.title} · 查看弹唱谱</button>}
      <small>{tab === 'arp' ? '低 = 和弦最低弦，数字 = 弦号。拇指拨低音，食指、中指、无名指分别拨 3、2、1 弦。' : '↓ 下扫　↑ 上扫　· 空挥。保持手腕匀速摆动。'}
        {selected && list.includes(selected) && chord.current !== selected.chordRhythm && '　右手已自定义，点回歌名可恢复预设。'}
      </small>
    </section>
  );
}

function ControlGrid() {
  const p = useUi('panel');
  if (!p) return null;
  const { chord } = p;
  return (
    <>
      {p.devMode && (
        <div className="dev-mode-banner">
          <span><Icon name="tool" size={13} /> 开发模式已启用（关卡全解锁 · 连按 5 次 P 或点击右侧退出）</span>
          <button type="button" className="btn btn-sm btn-outline-warning" onClick={actions.toggleDevMode}>退出开发模式</button>
        </div>
      )}
      {chord && <ChordSongShelf key={chord.hand} chord={chord} />}
      <div className="control-grid">
        <div id="levelWrap" className="control" hidden={p.levelHidden}>
          <div className="control-head">
            <span id="levelLabel" className="control-title">{chord ? '阶段' : '练习'}</span>
            {p.warmupModes && (
              <span id="warmupModeWrap" className="head-tools">
                <Choices id="warmupModes" className="choices seg" label="拨弦方式" data={p.warmupModes} />
                <button id="pickLesson" className="btn btn-sm btn-link" onClick={actions.pickLesson}>拨片教程 ↗</button>
              </span>
            )}
          </div>
          <Picker key={p.slotKey} id="levels" label="练习级别" data={p.levels} />
          {chord && (
            <div id="chordTools" className="control-foot">
              <small id="chordProgression">{chord.progression}</small>
              <span className="foot-tools">
                <button id="chordBacking" className="btn btn-sm btn-outline-light" aria-pressed={chord.backing} hidden={chord.muted} onClick={actions.chordBacking}>根音伴奏</button>
                <button id="singMode" className="btn btn-sm btn-outline-light" aria-pressed={chord.sing} title="边弹边唱，时长计入弹唱" onClick={actions.singMode}><Icon name="sing" size={14} /> 弹唱</button>
                <button id="openChanges" className="btn btn-sm btn-warning" onClick={actions.openChanges}><Icon name="timer" size={14} /> 一分钟换和弦</button>
              </span>
            </div>
          )}
        </div>
        {chord && (
          <div id="chordRhythmWrap" className="control">
            <div className="control-head">
              <span className="control-title">右手</span>
              <span className="head-tools">
                <Choices id="chordHands" className="choices seg" label="扫弦或分解" data={chord.hands} disabledIndex={chord.muted ? 1 : undefined} />
                <button id="noRhythm" className="btn btn-sm btn-outline-light" aria-pressed={chord.noRhythm} hidden={chord.muted} title="不跟节奏型，每小节只扫一下，专心换和弦" onClick={chord.toggleNoRhythm}>只换和弦</button>
              </span>
            </div>
            <Picker key={chord.preset?.id} id="chordRhythms" label="节奏型" data={chord.rhythms}>
              {chord.showPhrases && <button type="button" className="pick-more" onClick={chord.showPhrases}>口令节奏（倒车请注意…）▸</button>}
            </Picker>
          </div>
        )}
      </div>
    </>
  );
}

function Review() {
  const status = useUi('status');
  const next = useUi('nextButton');
  return (
    <div className="review">
      <p id="status" role="status">{status}</p>
      {next && <button id="next" className="btn btn-warning" disabled={next.disabled} onClick={actions.next}>{next.text}</button>}
    </div>
  );
}

function FocusExercise() {
  const panel = useUi('panel');
  const clock = useUi('clock');
  const beat = useUi('beat');
  const play = useUi('playLabel');
  const tempo = useUi('tempo');
  const micOn = useUi('micOn');
  const pattern = panel?.chord?.rhythms.items.find(item => item.selected);
  const title = panel?.chord?.preset?.title ?? panel?.levels.items.find(item => item.selected)?.name ?? panel?.title;
  const status = useUi('status');
  return <dialog id="exerciseFocus" aria-label="吉他沉浸跟练"
    onCancel={event => {event.preventDefault(); actions.endFocus();}}>
    <div className="exercise-focus-layout">
      <div className="exercise-focus-heading"><div><strong>{title}</strong>
        {pattern && <small>{panel.chord.hand === 'arp' ? '分解' : '扫弦'} · {pattern.name}</small>}</div>
        <span>{clock?.timer}</span></div>
      <div className="stage exercise-focus-stage"><div id="focusNotation" /></div>
      <div className="exercise-focus-beats" aria-label="节拍">{Array.from({length:beat?.beats ?? 4},(_,i)=><span key={i} className={beat?.count===i?'lit':''}>{i+1}</span>)}</div>
      <div className="exercise-focus-transport">
        {tempo && <div className="practice-options focus-speed" role="group" aria-label="跟练速度">
          <button aria-label="慢 2 BPM" disabled={tempo.bpm <= TEMPO_MIN} onClick={() => actions.setBpm(tempo.bpm - 2)}>−</button>
          <output>{tempo.bpm} BPM</output>
          <button aria-label="快 2 BPM" disabled={tempo.bpm >= TEMPO_MAX} onClick={() => actions.setBpm(tempo.bpm + 2)}>+</button>
        </div>}
        <button onClick={actions.play} data-focus-play className="btn btn-warning">{play === '暂停' ? '暂停' : '继续'} <kbd>空格</kbd></button>
        <button onClick={actions.restart} className="btn btn-outline-light">重来</button>
        {panel?.hasDemo && <button className="btn btn-outline-light" aria-pressed={panel.demoOn} onClick={actions.demo}>示范声{panel.demoOn ? '开' : '关'}</button>}
        {micOn && <button className="btn btn-outline-light" onClick={actions.micToggle}>停止听音</button>}
        <button onClick={actions.endFocus} className="btn btn-outline-light">结束跟练 <kbd>Esc</kbd></button>
      </div>
      {status==='声音未启动，请重试。' && <p role="alert">{status}</p>}
    </div>
  </dialog>;
}

// 这一层不订阅状态、不会重渲染：section 的 hidden 和 .stage 的 has-score 由引擎直接切换。
export function PracticePanel() {
  return (
    <>
      <FocusExercise />
      <section id="practicePanel" className="studio">
        <Heading />
        <ScorePosition />
        <div className="stage">
          <EarQuiz />
          <div id="visual" />
        </div>
        <TimingMeter />
        <SectionBar />
        <EarStages />
        <Console />
        <ControlGrid />
        <div className="practice-feedback"><Review /><Ladder /></div>
      </section>
      <section id="study" className="study-flow" aria-label="必修课程正文" hidden>
        <div id="studyCourses" />
      </section>
    </>
  );
}
