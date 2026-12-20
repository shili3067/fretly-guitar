import React, { useEffect, useRef, useState } from 'react';
import { CHORD_DEGREE_LESSONS, CHORD_DEGREE_STAGES } from '../../guitar/chord-degree-courses.js';
import { chords as CHORD_SHAPES, openStrings } from '../../lessons.js';
import { timeLabel } from '../../records.js';
import { chordDiagram } from '../../views.js';
import { UnifiedCourseShell } from '../common/UnifiedCourseShell.jsx';
import { actions } from '../ui-store.js';
import './chord-degree-course.css';

export const CHORD_COMPLETED_KEY = 'guitar_chord_degree_completed';
export const CHORD_STUDY_MS_KEY = 'guitar_chord_degree_study_ms';

function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/** 用 Web Audio 轻柔拨响单个吉他和弦（按真实空弦+品位从低音弦到高音弦扫弦） */
function playGuitarChord(ctx, chordName, startAt = ctx.currentTime) {
  const shape = CHORD_SHAPES[chordName];
  if (!shape) return;
  const playable = [];
  for (let i = shape.frets.length - 1; i >= 0; i--) {
    const fret = shape.frets[i];
    if (fret >= 0) playable.push(openStrings[i] + fret);
  }
  playable.forEach((midi, idx) => {
    const t = startAt + idx * 0.028;
    const osc = ctx.createOscillator();
    const harm = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'triangle';
    harm.type = 'sine';
    const freq = midiToFreq(midi);
    osc.frequency.setValueAtTime(freq, t);
    harm.frequency.setValueAtTime(freq * 2, t);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, t);
    filter.frequency.exponentialRampToValueAtTime(650, t + 1.1);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.11, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, t + 1.35);

    osc.connect(filter);
    harm.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(t);
    harm.start(t);
    osc.stop(t + 1.4);
    harm.stop(t + 1.4);
  });
}

export function ChordDegreeCourse({ open, initialLessonId, onClose, onProgressChange }) {
  const [completedIds, setCompletedIds] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(CHORD_COMPLETED_KEY));
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });
  const [sessionMs, setSessionMs] = useState(0);
  const [playingChord, setPlayingChord] = useState('');
  const audioRef = useRef(null);
  const timersRef = useRef([]);
  const activeLessonRef = useRef(initialLessonId || CHORD_DEGREE_LESSONS[0].id);
  const lastFlushRef = useRef(Date.now());

  useEffect(() => {
    if (initialLessonId) activeLessonRef.current = initialLessonId;
  }, [initialLessonId]);

  const clearTimers = () => {
    timersRef.current.forEach(id => clearTimeout(id));
    timersRef.current = [];
  };

  function flushStudyTime() {
    if (document.hidden) {
      lastFlushRef.current = Date.now();
      return;
    }
    const now = Date.now();
    const delta = now - lastFlushRef.current;
    lastFlushRef.current = now;
    if (delta < 500) return;
    const clamped = Math.min(delta, 30_000);
    setSessionMs(prev => prev + clamped);
    try {
      const prevTotal = Number(localStorage.getItem(CHORD_STUDY_MS_KEY)) || 0;
      localStorage.setItem(CHORD_STUDY_MS_KEY, String(prevTotal + clamped));
    } catch {
      // ignore
    }
    actions.logChordStudy?.(activeLessonRef.current, clamped);
    onProgressChange?.();
  }

  useEffect(() => {
    if (!open) return;
    setSessionMs(0);
    lastFlushRef.current = Date.now();

    const tick = setInterval(flushStudyTime, 5000);
    const onVisibility = () => {
      if (document.hidden) flushStudyTime();
      else lastFlushRef.current = Date.now();
    };
    const onKey = e => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        flushStudyTime();
        onClose?.();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('keydown', onKey, true);
    return () => {
      clearInterval(tick);
      flushStudyTime();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('keydown', onKey, true);
      clearTimers();
    };
  }, [open, onClose]);

  if (!open) return null;

  function ensureAudio() {
    if (!audioRef.current) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) audioRef.current = new AudioCtx();
    }
    if (audioRef.current?.state === 'suspended') {
      audioRef.current.resume().catch(() => {});
    }
    return audioRef.current;
  }

  function handlePlaySingle(name) {
    const ctx = ensureAudio();
    if (!ctx) return;
    clearTimers();
    setPlayingChord(name);
    playGuitarChord(ctx, name, ctx.currentTime);
    timersRef.current.push(setTimeout(() => setPlayingChord(''), 900));
  }

  function handlePlayProgression(chordList) {
    const ctx = ensureAudio();
    if (!ctx || !chordList?.length) return;
    clearTimers();
    const base = ctx.currentTime + 0.04;
    chordList.forEach((name, idx) => {
      playGuitarChord(ctx, name, base + idx * 1.15);
      timersRef.current.push(setTimeout(() => setPlayingChord(name), idx * 1150));
    });
    timersRef.current.push(setTimeout(() => setPlayingChord(''), chordList.length * 1150 + 300));
  }

  function handleCompleteLesson(lesson) {
    flushStudyTime();
    if (completedIds.includes(lesson.id)) return;
    const next = [...completedIds, lesson.id];
    setCompletedIds(next);
    try {
      localStorage.setItem(CHORD_COMPLETED_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    actions.logChordStudy?.(lesson.id, 0, { passed: true, title: lesson.title });
    onProgressChange?.();
  }

  function renderLessonExtra(lesson) {
    const validChords = (lesson.chords || []).filter(name => CHORD_SHAPES[name]);
    return (
      <>
        {validChords.length > 0 && (
          <div className="cd-chord-stage">
            <div className="cd-stage-head">
              <div className="cd-stage-meta">
                <span className="cd-degree-badge">{lesson.degreeBadge}</span>
                <span className="cd-progression-text">{lesson.progression}</span>
              </div>
              <button
                type="button"
                className="cd-play-btn"
                onClick={() => handlePlayProgression(validChords)}
              >
                ▶ 连续试听进行
              </button>
            </div>
            <div className="cd-diagrams-grid">
              {validChords.map(name => (
                <button
                  key={name}
                  type="button"
                  className={`cd-diagram-tile ${playingChord === name ? 'is-playing' : ''}`}
                  title={`点击试听 ${name} 和弦`}
                  onClick={() => handlePlaySingle(name)}
                >
                  <div
                    className="cd-diagram-svg"
                    dangerouslySetInnerHTML={{ __html: chordDiagram(name) }}
                  />
                  <span className="cd-diagram-hint">点我听声</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {lesson.songs?.length > 0 && (
          <div className="cd-songs-card">
            <div className="cd-songs-title">经典歌曲实战应用（听歌就能对上号）</div>
            <div className="cd-songs-list">
              {lesson.songs.map((song, idx) => (
                <div key={idx} className="cd-song-item">
                  <div className="cd-song-top">
                    <strong>《{song.title}》</strong>
                    <span>{song.artist} · {song.key}</span>
                  </div>
                  <div className="cd-song-prog">{song.progression}</div>
                  <p className="cd-song-tip">{song.tip}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <div className="cd-modal-backdrop" role="dialog" aria-modal="true" aria-label="和弦级数系统课">
      <div className="cd-modal-topbar">
        <div className="cd-modal-brand">
          <h2>和弦级数系统课</h2>
          <small>
            已掌握 {completedIds.length} / {CHORD_DEGREE_LESSONS.length} 课 · 本次学习 {timeLabel(sessionMs)}（自动计入学习时长）
          </small>
        </div>
        <button
          type="button"
          className="cd-close-btn"
          onClick={() => {
            flushStudyTime();
            onClose?.();
          }}
        >
          返回吉他练习台 (Esc)
        </button>
      </div>
      <div className="cd-modal-body">
        <UnifiedCourseShell
          key={initialLessonId || 'default'}
          tracks={CHORD_DEGREE_STAGES}
          initialTrackId="foundations"
          initialLessonId={initialLessonId}
          completedIds={completedIds}
          sequentialLock={false}
          theme="guitar"
          expLabel="通关打卡"
          practiceTitle="30 秒上手弹一弹"
          onCompleteLesson={handleCompleteLesson}
          onLessonChange={les => {
            flushStudyTime();
            activeLessonRef.current = les.id;
          }}
          renderLessonExtra={renderLessonExtra}
          storageKey="guitar_chord_degree_progress"
        />
      </div>
    </div>
  );
}
