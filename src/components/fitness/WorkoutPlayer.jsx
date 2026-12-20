import React, { useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  clockText,
  preparationMs,
  newSession,
  updateSession,
  sessionStats,
} from '../../fitness/mat-workout.js';
import { drumStep, playCue } from '../../fitness/workout-audio.js';
import { MatPose } from './MatPose.jsx';

const phaseName = (p) => p.ex.name + (p.side ? ' · ' + p.side + '侧' : '');
const DIAL_PALETTE = [
  '#0284C7', // 天空蓝
  '#059669', // 翡翠绿
  '#7C3AED', // 紫罗兰
  '#E11D48', // 珊瑚玫红
  '#D97706', // 琥珀金
  '#0D9488', // 青碧绿
  '#4F46E5', // 靛蓝
  '#65A30D', // 青柠绿
];
function hashExerciseId(id = '') {
  let sum = 0;
  for (let i = 0; i < id.length; i++) sum = (sum * 31 + id.charCodeAt(i)) | 0;
  return Math.abs(sum);
}

export function WorkoutPlayer({ phases, sound, bank, onFinish }) {
  const dialog = useRef(null);
  const [paletteSeed] = useState(() => Math.floor(Math.random() * DIAL_PALETTE.length));
  const [state, dispatch] = useReducer(
    (prev, event) => updateSession(phases, prev, event),
    null,
    () => newSession(performance.now(), preparationMs),
  );
  const act = (type) => dispatch({ type, now: performance.now() });
  const phase = phases[state.index];
  const preparing = state.readyMs > 0;
  const [muted, setMuted] = useState(false);
  const activeBank = muted ? null : bank;
  const rest = phase?.type === 'rest';
  const next = phases.slice(state.index + 1).find((p) => p.type === 'work');
  const left = preparing
    ? Math.ceil(state.readyMs / 1000)
    : phase
      ? Math.ceil(phase.sec - state.progress / 1000)
      : 0;
  const stats = sessionStats(phases, state);
  const exTone = DIAL_PALETTE[(hashExerciseId(phase?.ex?.id) + paletteSeed) % DIAL_PALETTE.length];
  const activeTone = state.ended ? '#059669' : rest ? '#0D9488' : preparing ? '#0284C7' : exTone;
  const lastCue = useRef({});
  useLayoutEffect(() => {
    const el = dialog.current;
    el.showModal();
    return () => el.close();
  }, []);
  useEffect(() => {
    if (state.ended || state.paused) return;
    const timer = setInterval(() => act('tick'), 80);
    return () => clearInterval(timer);
  }, [state.paused, state.ended]);
  useEffect(() => {
    if (state.paused && !state.ended) return;
    const prior = lastCue.current;
    if (preparing && !state.ended) {
      if (prior.ready !== left) playCue(activeBank, sound, 'ready');
      prior.ready = left;
      return;
    }
    const justFinishedSet = state.setSignal && prior.signal !== state.setSignal;
    if (justFinishedSet) playCue(activeBank, sound, 'set');
    prior.signal = state.setSignal;
    if (state.ended) {
      if (
        !prior.ended &&
        state.completed.filter((i) => phases[i].type === 'work').length ===
          phases.filter((p) => p.type === 'work').length
      )
        playCue(activeBank, sound, 'finish', 3, justFinishedSet ? 0.32 : 0);
      prior.ended = true;
      return;
    }
    if (prior.visit !== state.visit) {
      playCue(activeBank, sound, rest ? 'rest' : 'start', 3, justFinishedSet ? 0.32 : 0);
      prior.visit = state.visit;
      prior.left = null;
    }
    if (left <= 3 && prior.left !== left) playCue(activeBank, sound, 'count', left);
    prior.left = left;
  }, [
    state.visit,
    state.setSignal,
    state.ended,
    state.paused,
    state.completed,
    left,
    rest,
    activeBank,
    preparing,
    sound,
    phases,
  ]);
  useEffect(() => {
    if (preparing || muted || state.ended || state.paused || rest || !sound.channels.beat.enabled) return;
    let beat = 0;
    const play = () => {
      const accent = sound.pattern[beat++ % sound.pattern.length];
      drumStep(bank, accent, sound.channels.beat.volume);
    };
    play();
    const timer = setInterval(play, 30000 / sound.bpm);
    return () => clearInterval(timer);
  }, [bank, sound, preparing, muted, state.visit, state.paused, state.ended, rest]);
  const pelvic = phase?.ex.id === 'ex_kegel_hold' ? 5 : phase?.ex.id === 'ex_kegel_pulse' ? 1 : 0;
  const instruction = rest ? '放松肩膀，自然呼吸。' : phase?.ex.how;
  const cue =
    pelvic && !rest
      ? (Math.floor(state.progress / 1000 / pelvic) % 2 ? '放松' : '轻收') +
        ' · ' +
        (pelvic - (Math.floor(state.progress / 1000) % pelvic)) +
        ' 秒'
      : phase?.ex.breath;
  function keydown(e) {
    if (e.metaKey || e.altKey || e.ctrlKey || e.isComposing) return;
    if (!state.ended && e.code === 'KeyM') {
      e.preventDefault();
      if (!e.repeat) setMuted((value) => !value);
      return;
    }
    const type = { ArrowLeft: 'prev', ArrowRight: 'next', Space: 'pause', Enter: 'end', NumpadEnter: 'end' }[
      e.code
    ];
    if (!type || (state.ended && !e.repeat)) return;
    e.preventDefault();
    e.stopPropagation();
    if (!e.repeat && !state.ended) act(type);
  }
  return createPortal(
    <dialog
      ref={dialog}
      className={'mat-player' + (rest ? ' mat-rest' : '')}
      style={{ '--tone': activeTone }}
      aria-label="全屏跟练"
      data-modal-open="true"
      onKeyDownCapture={keydown}
      onCancel={(e) => {
        e.preventDefault();
        if (!state.ended) act('end');
      }}
    >
      {state.ended ? (
        <div className="mat-result">
          <h2>训练总结</h2>
          <dl>
            {[
              ['实际用时', clockText(stats.seconds)],
              ['做过的动作', stats.actions],
              ['完成组数', stats.sets],
            ].map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <button autoFocus onClick={() => onFinish(stats)}>
            {stats.seconds ? '记录并返回' : '返回跟练'}
          </button>
        </div>
      ) : (
        <div className="mat-run">
          <div className="mat-session-bar">
            <div className="mat-session-pills">
              <span className="mat-pill is-cat">{preparing ? '准备' : rest ? '休息' : phase.ex.category}</span>
              <span className="mat-pill">第 {phase.set} / {phase.sets} 组</span>
            </div>
            <button title="回车结束" aria-keyshortcuts="Enter" onClick={() => act('end')}>
              提前结束 ↵
            </button>
          </div>
          <div className="mat-action">
            <h2>{preparing ? '准备 · ' + phaseName(phase) : rest ? '组间休息' : phaseName(phase)}</h2>
            <p>{instruction}</p>
          </div>
          <div className="mat-stage-center">
            <div
              className={'mat-dial' + (!preparing && !rest ? ' is-go' : '') + (!preparing && left <= 3 ? ' urgent' : '')}
              style={{
                '--pulse': (left === 3 ? 0.58 : left === 2 ? 0.44 : 0.32) + 's',
                '--cycle': (rest ? 6 : pelvic ? pelvic * 2 : 6) + 's',
                animationPlayState: state.paused ? 'paused' : 'running',
              }}
              key={state.visit}
            >
              <svg className="mat-ring" viewBox="0 0 100 100" aria-hidden="true">
                <circle cx="50" cy="50" r="46" />
                <circle
                  cx="50"
                  cy="50"
                  r="46"
                  stroke={activeTone}
                  pathLength="100"
                  strokeDasharray="100"
                  strokeDashoffset={
                    preparing
                      ? 100 * (1 - state.readyMs / preparationMs)
                      : (100 * state.progress) / (phase.sec * 1000)
                  }
                />
              </svg>
              <div className="mat-digits-wrap" role="timer" aria-label={left + ' 秒'}>
                <span className="mat-phase-pill">
                  {state.paused ? 'PAUSED' : preparing ? 'READY' : rest ? 'REST' : 'GO'}
                </span>
                <span className="mat-digits-num">{left}</span>
                <span className="mat-digits-unit">SEC</span>
              </div>
            </div>
            <div className="mat-under">
              {!rest && <MatPose ex={phase.ex} />}
              <span>{state.paused ? '已暂停' : preparing ? '倒数后开始' : rest ? '调整呼吸，准备下一组' : cue}</span>
            </div>
          </div>
          <footer>
            <div className="mat-transport">
              <button disabled={!rest && !phase.index} onClick={() => act('prev')}>
                ← 上一个
              </button>
              <button
                className="mat-primary"
                autoFocus
                title="空格暂停或继续"
                aria-keyshortcuts="Space"
                onClick={() => act('pause')}
              >
                {state.paused ? '继续' : '暂停'} <kbd>空格</kbd>
              </button>
              <button onClick={() => act('next')}>{preparing ? '立即开始' : '跳过'} →</button>
              <button aria-pressed={muted} aria-keyshortcuts="M" onClick={() => setMuted((v) => !v)}>
                {muted ? '开声音' : '静音'} <kbd>M</kbd>
              </button>
            </div>
            <small>
              {preparing
                ? '第一个动作　' + phaseName(phase)
                : next
                  ? '下一个　' + phaseName(next) + '　·　第 ' + next.set + ' 组'
                  : '最后一组'}
            </small>
          </footer>
        </div>
      )}
    </dialog>,
    document.body,
  );
}
