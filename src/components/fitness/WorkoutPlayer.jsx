import React, { useState, useEffect, useRef } from 'react';
import { EXERCISE_LIBRARY, ANATOMICAL_MUSCLES } from '../../fitness/fitness-data.js';
import { FitnessIcon } from './FitnessIcons.jsx';

/**
 * 沉浸式全屏跟练计时器与动作播放器 (Peloton / Apple Fitness+ 运动实验室级)
 * - 每次秒数大字倒计时、环形能量进度指示
 * - 呼吸节拍视觉呼吸灯 (吸气 4s → 屏息 2s → 呼气 4s)
 * - "下一步动作 Up Next" 预告条
 * - Web Audio API 原生无损节奏蜂鸣与切换音效 (支持静音/开启切换)
 * - 组间休息自动切入与深层心率平复提示
 * - 训练完成结算大屏与一键打卡
 */

// Web Audio API 纯音频节拍合成器
function playTone(freq, type = 'sine', duration = 0.12, volume = 0.2) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {
    // ignore
  }
}

export function WorkoutPlayer({ routine, onFinish, onClose }) {
  const [soundEnabled, setSoundEnabled] = useState(true);

  // 组装训练步骤流水线
  const timeline = useRef([]);
  useEffect(() => {
    const list = [];
    routine.exercises.forEach((item, idx) => {
      const exMeta = EXERCISE_LIBRARY.find(e => e.id === item.exerciseId) || {
        name: '训练动作',
        targetMuscleId: 'core',
        category: 'strength',
        cues: '保持核心收紧，平稳呼吸。'
      };
      const muscleMeta = ANATOMICAL_MUSCLES.find(m => m.id === exMeta.targetMuscleId);

      list.push({
        type: exMeta.category === 'stretch' ? 'stretch' : 'exercise',
        name: exMeta.name,
        targetMuscle: muscleMeta?.name || '深层核心',
        cues: exMeta.cues,
        duration: item.sec || 30,
        index: idx + 1,
        total: routine.exercises.length
      });

      if (item.rest > 0 && idx < routine.exercises.length - 1) {
        list.push({
          type: 'rest',
          name: '组间休整与深呼吸',
          targetMuscle: '自主神经平复',
          cues: '用鼻子长吸气 4 秒，嘴巴缓慢吐气 6 秒，放松盆底与下背肌肉，平复心率。',
          duration: item.rest,
          index: idx + 1,
          total: routine.exercises.length
        });
      }
    });
    timeline.current = list;
  }, [routine]);

  const [stepIndex, setStepIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(routine.exercises[0]?.sec || 30);
  const [isRunning, setIsRunning] = useState(true);
  const [isCompleted, setIsCompleted] = useState(false);
  const [elapsedTotalSec, setElapsedTotalSec] = useState(0);

  // 呼吸节拍状态（4秒吸气，2秒持握，4秒呼气）
  const [breathPhase, setBreathPhase] = useState('吸气 Inhale');

  const currentStep = timeline.current[stepIndex] || {
    type: 'exercise',
    name: routine.exercises[0]?.name || '准备开始',
    duration: 30,
    index: 1,
    total: routine.exercises.length
  };

  // 下一个动作预览
  const nextStep = timeline.current[stepIndex + 1] || null;

  // 倒计时主循环
  useEffect(() => {
    if (!isRunning || isCompleted) return;

    const timer = setInterval(() => {
      setElapsedTotalSec(prev => prev + 1);

      // 呼吸节拍切换
      const cycle = elapsedTotalSec % 10;
      if (cycle < 4) setBreathPhase('吸气 · Inhale');
      else if (cycle < 6) setBreathPhase('持握 · Hold');
      else setBreathPhase('深呼 · Exhale');

      setTimeLeft(prev => {
        if (soundEnabled && prev <= 4 && prev > 1) {
          // 倒数 3, 2, 1 蜂鸣
          playTone(520, 'sine', 0.08, 0.15);
        }

        if (prev <= 1) {
          // 切换动作完成音
          if (soundEnabled) playTone(880, 'triangle', 0.25, 0.2);

          if (stepIndex + 1 < timeline.current.length) {
            const nextIdx = stepIndex + 1;
            setStepIndex(nextIdx);
            return timeline.current[nextIdx].duration;
          } else {
            setIsCompleted(true);
            setIsRunning(false);
            return 0;
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isRunning, isCompleted, stepIndex, soundEnabled, elapsedTotalSec]);

  const handlePrev = () => {
    if (stepIndex > 0) {
      const prevIdx = stepIndex - 1;
      setStepIndex(prevIdx);
      setTimeLeft(timeline.current[prevIdx].duration);
    }
  };

  const handleNext = () => {
    if (stepIndex + 1 < timeline.current.length) {
      const nextIdx = stepIndex + 1;
      setStepIndex(nextIdx);
      setTimeLeft(timeline.current[nextIdx].duration);
    } else {
      setIsCompleted(true);
      setIsRunning(false);
    }
  };

  const progressPercent = currentStep.duration > 0
    ? ((currentStep.duration - timeLeft) / currentStep.duration) * 100
    : 0;

  // 主题配色
  const isRest = currentStep.type === 'rest';
  const isStretch = currentStep.type === 'stretch';
  const ringColor = isRest ? '#38bdf8' : (isStretch ? '#10b981' : '#f59e0b');

  return (
    <div className="fit-player-modal-overlay">
      <div className="fit-player-container">
        {/* 顶部控制栏 */}
        <div className="player-top-header">
          <div className="routine-info-chip">
            <FitnessIcon name="dumbbell" size={14} style={{ marginRight: 6 }} />
            <span>{routine.name}</span>
          </div>

          <div className="player-header-actions">
            <button
              type="button"
              className="btn-sound-toggle"
              onClick={() => setSoundEnabled(!soundEnabled)}
              title={soundEnabled ? '静音' : '开启节拍音效'}
            >
              <FitnessIcon name={soundEnabled ? 'soundOn' : 'soundOff'} size={15} />
            </button>

            <div className="total-elapsed-chip">
              <FitnessIcon name="timer" size={14} style={{ marginRight: 6 }} />
              <span>{Math.floor(elapsedTotalSec / 60)}分 {elapsedTotalSec % 60}秒</span>
            </div>

            <button type="button" className="btn-close-player" onClick={onClose} title="退出跟练">
              &times;
            </button>
          </div>
        </div>

        {!isCompleted ? (
          <div className="player-active-stage">
            {/* 步骤类别与动作指示 */}
            <div className="step-badge-row">
              <span className={`step-type-pill ${isRest ? 'pill-rest' : (isStretch ? 'pill-stretch' : 'pill-work')}`}>
                {isRest ? '组间休整 REST' : (isStretch ? `拉伸 ${currentStep.index} / ${currentStep.total}` : `动作 ${currentStep.index} / ${currentStep.total}`)}
              </span>
              <span className="step-target-pill">
                <FitnessIcon name={isStretch ? 'stretch' : 'shield'} size={13} style={{ marginRight: 4 }} />
                刺激部位：{currentStep.targetMuscle}
              </span>
              <span className="breath-pulse-pill">
                <FitnessIcon name="breath" size={12} style={{ marginRight: 4 }} />
                {breathPhase}
              </span>
            </div>

            <h2 className="step-action-name">{currentStep.name}</h2>
            <p className="step-cues-text">{currentStep.cues}</p>

            {/* 核心大秒数环形倒计时 */}
            <div className="countdown-ring-box">
              <svg className="ring-svg" width="280" height="280" viewBox="0 0 280 280">
                <circle
                  className="ring-bg"
                  cx="140"
                  cy="140"
                  r="120"
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.08)"
                  strokeWidth="14"
                />
                <circle
                  className="ring-fill"
                  cx="140"
                  cy="140"
                  r="120"
                  fill="none"
                  stroke={ringColor}
                  strokeWidth="14"
                  strokeDasharray={2 * Math.PI * 120}
                  strokeDashoffset={2 * Math.PI * 120 * (1 - progressPercent / 100)}
                  strokeLinecap="round"
                />
              </svg>

              <div className="countdown-inner-content">
                <span className="countdown-digits">{timeLeft}</span>
                <span className="countdown-unit">SECONDS REMAINING</span>
              </div>
            </div>

            {/* 下一步预告条 */}
            {nextStep && (
              <div className="up-next-bar">
                <span className="up-next-label">下一步 Up Next:</span>
                <span className="up-next-name">{nextStep.name}</span>
                <span className="up-next-sec">({nextStep.duration}s)</span>
              </div>
            )}

            {/* 播放控制按钮栏 */}
            <div className="player-actions-row">
              <button
                type="button"
                className="btn btn-outline-light btn-circle"
                onClick={handlePrev}
                disabled={stepIndex === 0}
                title="上一步骤"
              >
                <FitnessIcon name="backward" size={16} />
              </button>

              <button
                type="button"
                className={`btn btn-circle-primary ${isRunning ? 'btn-active' : ''}`}
                onClick={() => setIsRunning(!isRunning)}
                title={isRunning ? '暂停' : '继续'}
              >
                <FitnessIcon name={isRunning ? 'pause' : 'play'} size={24} />
              </button>

              <button
                type="button"
                className="btn btn-outline-light btn-circle"
                onClick={handleNext}
                title="跳过此步骤"
              >
                <FitnessIcon name="forward" size={16} />
              </button>
            </div>
          </div>
        ) : (
          /* 训练完成结算大屏 */
          <div className="player-finish-card">
            <div className="finish-icon-trophy">
              <FitnessIcon name="award" size={56} color="#fbbf24" />
            </div>
            <h2 className="finish-title">本次训练圆满完成！</h2>
            <p className="finish-sub">动作模式完整闭环，深层核心与神经肌肉募集已充分激活。</p>

            <div className="finish-stats-grid">
              <div className="f-stat-box">
                <span className="f-stat-val">{Math.ceil(elapsedTotalSec / 60)} 分钟</span>
                <span className="f-stat-lbl">实战总用时</span>
              </div>
              <div className="f-stat-box">
                <span className="f-stat-val">{routine.exercises.length} 个动作</span>
                <span className="f-stat-lbl">完成动作数</span>
              </div>
              <div className="f-stat-box">
                <span className="f-stat-val">+60 EXP</span>
                <span className="f-stat-lbl">体能造诣积累</span>
              </div>
            </div>

            <div className="finish-action-row">
              <button
                type="button"
                className="btn btn-warning btn-lg"
                onClick={() => onFinish?.(Math.max(1, Math.ceil(elapsedTotalSec / 60)), routine.name)}
              >
                <FitnessIcon name="check" size={18} style={{ marginRight: 6 }} />
                记录打卡并归档至 1000 小时档案
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
