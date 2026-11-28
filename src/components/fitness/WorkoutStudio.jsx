import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  byId,
  categories,
  stretchGroups,
  gymBodyParts,
  gymPresets,
  clockText,
  allExercises,
  itemFor,
  normalizeItems,
  presets,
  timelineFor,
  bounded,
  boundedWeight,
} from '../../fitness/mat-workout.js';
import { cueLabels, drumStep, rhythms, playCue, openDrums, readSound } from '../../fitness/workout-audio.js';
import { MatPose } from './MatPose.jsx';
import { WorkoutPlayer } from './WorkoutPlayer.jsx';
import './mat-workout.css';

function SoundPanel({ sound, change }) {
  const previewBank = useRef(null);
  const previewTimer = useRef(null);
  const [playing, setPlaying] = useState(null);
  function releasePreview() {
    clearTimeout(previewTimer.current);
    previewBank.current?.close();
    previewBank.current = null;
  }
  useEffect(() => releasePreview, []);
  function preview(key, settings = sound, toggle = true) {
    releasePreview();
    if (toggle && playing === key) {
      setPlaying(null);
      return;
    }
    const bank = openDrums();
    if (!bank) {
      setPlaying(null);
      return;
    }
    previewBank.current = bank;
    setPlaying(key);
    let duration = 1;
    if (key === 'beat') {
      const step = 30 / settings.bpm;
      settings.pattern.forEach((accent, i) =>
        drumStep(bank, accent, settings.channels.beat.volume, i * step),
      );
      duration = settings.pattern.length * step;
    } else {
      const count = key === 'count' ? 3 : key === 'ready' ? 5 : 1;
      for (let i = 0; i < count; i++) playCue(bank, settings, key, count - i, i, true);
      duration = count;
    }
    previewTimer.current = setTimeout(() => {
      releasePreview();
      setPlaying(null);
    }, duration * 1000);
  }
  function chooseRhythm(rhythm) {
    const settings = { ...sound, pattern: rhythm.steps };
    change(settings);
    preview('beat', settings, false);
  }
  useEffect(() => {
    function shortcut(event) {
      if (
        event.repeat ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.isComposing ||
        event.target.closest?.('input,textarea,select,[contenteditable=true]')
      )
        return;
      const match = /^(?:Digit|Numpad)([0-9])$/.exec(event.code);
      if (match) {
        event.preventDefault();
        chooseRhythm(rhythms[(Number(match[1]) + 9) % 10]);
      }
    }
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  });
  const setChannel = (id, patch) =>
    change({ ...sound, channels: { ...sound.channels, [id]: { ...sound.channels[id], ...patch } } });
  return (
    <div className="mat-sounds">
      {Object.entries(cueLabels).map(([id, label]) => {
        const channel = sound.channels[id];
        return (
          <div className="mat-channel" key={id}>
            <button
              aria-pressed={channel.enabled}
              onClick={() => setChannel(id, { enabled: !channel.enabled })}
            >
              {label} · {channel.enabled ? '开' : '关'}
            </button>
            <input
              aria-label={label + '音量'}
              type="range"
              min="0"
              max="100"
              value={channel.volume}
              onChange={(e) => setChannel(id, { volume: Number(e.target.value) })}
            />
            <output>{channel.volume}%</output>
            <button aria-label={(playing === id ? '停止试听' : '试听') + label} onClick={() => preview(id)}>
              {playing === id ? '停止' : '试听'}
            </button>
          </div>
        );
      })}
      <label className="mat-bpm">
        鼓速{' '}
        <input
          aria-label="鼓速"
          type="range"
          min="40"
          max="200"
          value={sound.bpm}
          onChange={(e) => change({ ...sound, bpm: Number(e.target.value) })}
        />
        {sound.bpm} BPM
      </label>
      <div className="mat-rhythms" role="group" aria-label="节奏型">
        {rhythms.map((rhythm, i) => (
          <button
            key={rhythm.name}
            aria-pressed={
              rhythm.steps.length === sound.pattern.length &&
              rhythm.steps.every((v, j) => v === sound.pattern[j])
            }
            aria-keyshortcuts={i < 10 ? String((i + 1) % 10) : undefined}
            onClick={() => chooseRhythm(rhythm)}
          >
            {rhythm.name} {i < 10 && <kbd>{(i + 1) % 10}</kbd>}
          </button>
        ))}
      </div>
      <div className="mat-beats">
        {sound.pattern.map((accent, i) => (
          <button
            key={i}
            aria-label={'第 ' + (i + 1) + ' 拍 ' + ['空', '轻', '重'][accent]}
            data-accent={accent}
            onClick={() =>
              change({ ...sound, pattern: sound.pattern.map((v, j) => (i === j ? (v + 1) % 3 : v)) })
            }
          >
            {['–', '轻', '重'][accent]}
          </button>
        ))}
      </div>
    </div>
  );
}

export function WorkoutStudio({ customRoutines = [], onSaveCustomRoutines, onLogTime, onGainExp }) {
  const allPresets = useMemo(() => [...gymPresets, ...presets, ...customRoutines], [customRoutines]);
  const [routine, setRoutine] = useState(gymPresets[0]);
  const dragSource = useRef(null);
  const [dropIndex, setDropIndex] = useState(null);
  const [items, setItems] = useState(() => normalizeItems(gymPresets[0].exercises));
  const [tab, setTab] = useState('动作库');
  const [filter, setFilter] = useState('全部');
  const [search, setSearch] = useState('');
  const [saveName, setSaveName] = useState(null);
  const [copied, setCopied] = useState(false);
  const [session, setSession] = useState(null);
  const [sound, setSound] = useState(readSound);
  const audio = useRef(null);

  function cleanup() {
    audio.current?.close();
    audio.current = null;
  }
  useEffect(() => cleanup, []);

  const normalizedPlan = useMemo(() => normalizeItems(items), [items]);
  const phases = useMemo(() => timelineFor(items), [items]);
  const seconds = useMemo(() => phases.reduce((n, p) => n + p.sec, 0), [phases]);
  const totalSets = useMemo(() => normalizedPlan.reduce((n, p) => n + p.sets, 0), [normalizedPlan]);
  const totalVolume = useMemo(
    () => normalizedPlan.reduce((n, p) => n + p.sets * p.reps * p.weight, 0),
    [normalizedPlan],
  );
  const omitted = routine.exercises.length - normalizeItems(routine.exercises).length;

  function select(r) {
    setRoutine(r);
    setItems(normalizeItems(r.exercises));
    setSaveName(null);
  }
  function update(index, key, value) {
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, [key]: value } : item)));
  }
  function clearDrag() {
    dragSource.current = null;
    setDropIndex(null);
  }
  function startDrag(event, source) {
    const row = event.currentTarget.closest('li, article');
    const planRow = document.querySelector('.mat-list [data-plan-index]');
    dragSource.current = {
      ...source,
      height: source.exercise ? (planRow?.offsetHeight ?? 98) : row.offsetHeight,
    };
    if (!source.exercise) setDropIndex(source.index);
    event.dataTransfer.effectAllowed = source.exercise ? 'copy' : 'move';
    event.dataTransfer.setData('text/plain', source.exercise?.name ?? items[source.index].exerciseId);
    event.dataTransfer.setDragImage(row, 24, 24);
  }
  function insertAt(event) {
    const list = event.currentTarget.querySelector('ol');
    const y = event.clientY - list.getBoundingClientRect().top;
    const rows = [...list.children];
    const source = dragSource.current;
    let position = y;
    if (source.exercise && dropIndex !== null) {
      const target = rows[dropIndex];
      const last = rows.at(-1);
      const gap = target?.offsetTop ?? (last ? last.offsetTop + last.offsetHeight : 0);
      if (y >= gap && y < gap + source.height) return dropIndex;
      if (y >= gap + source.height) position -= source.height;
    }
    const index = rows.findIndex((row) => position < row.offsetTop + row.offsetHeight / 2);
    return index < 0 ? rows.length : index;
  }
  function rowShift(index) {
    const source = dragSource.current;
    if (!source || dropIndex === null) return 0;
    if (source.exercise) return index >= dropIndex ? source.height : 0;
    if (index === source.index) {
      const rows = document.querySelector('.mat-list ol').children;
      const target = rows[dropIndex];
      const end = target
        ? target.offsetTop
        : rows[rows.length - 1].offsetTop + rows[rows.length - 1].offsetHeight;
      return end - rows[index].offsetTop - (dropIndex > index ? source.height : 0);
    }
    if (index >= dropIndex && index < source.index) return source.height;
    if (index > source.index && index < dropIndex) return -source.height;
    return 0;
  }
  function dragOver(event) {
    if (!dragSource.current) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = dragSource.current.exercise ? 'copy' : 'move';
    setDropIndex(insertAt(event));
  }
  function drop(event) {
    const source = dragSource.current;
    if (!source) return;
    event.preventDefault();
    const target = insertAt(event);
    setItems((previous) => {
      const next = [...previous];
      if (source.exercise) next.splice(target, 0, itemFor(source.exercise));
      else {
        const [item] = next.splice(source.index, 1);
        if (item) next.splice(target - Number(source.index < target), 0, item);
      }
      return next;
    });
    clearDrag();
  }
  function save() {
    if (!saveName?.trim() || !items.length) return;
    const r = {
      id: 'custom_' + Date.now(),
      name: saveName.trim(),
      category: 'custom',
      durationTotalSec: seconds,
      exercises: normalizeItems(items),
    };
    onSaveCustomRoutines?.([r, ...customRoutines]);
    select(r);
  }
  async function copyWorkoutText() {
    if (!normalizedPlan.length) return;
    const lines = [
      `【今日训练计划 · ${routine.name}】`,
      `共 ${normalizedPlan.length} 项 · ${totalSets} 组 · 预计 ${clockText(seconds)}${totalVolume > 0 ? ` · 总容量 ${totalVolume.toLocaleString()} kg` : ''}`,
      ...normalizedPlan.map((it, idx) => {
        const ex = byId.get(it.exerciseId);
        const loadStr = it.weight > 0 ? ` @ ${it.weight} kg` : '（自重/计时）';
        const part = ex?.bodyPart ? `[${ex.bodyPart}] ` : '';
        return `${idx + 1}. ${part}${ex?.name}｜${it.sets} 组 × ${it.reps} 次${loadStr}｜休 ${it.rest}s`;
      }),
    ];
    const text = lines.join('\n');
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2400);
  }
  function start() {
    if (!phases.length) return;
    audio.current = openDrums();
    setSession(phases);
  }
  function finish(stats) {
    cleanup();
    setSession(null);
    if (stats.seconds)
      onLogTime?.(
        Math.max(1, Math.round(stats.seconds / 60)),
        ('跟练 · ' + routine.name).slice(0, 120),
        clockText(stats.seconds) + '　' + stats.actions + ' 个动作　' + stats.sets + ' 组',
      );
    if (stats.sets) onGainExp?.(60, '完成训练跟练');
  }
  function changeSound(value) {
    setSound(value);
    try {
      localStorage.setItem('fitness_mat_sound', JSON.stringify(value));
    } catch {
      /* Session settings still apply. */
    }
  }

  const filterChips = ['全部', ...gymBodyParts, ...categories, ...stretchGroups];
  const filteredExercises = allExercises.filter((ex) => {
    const matchFilter =
      filter === '全部' ||
      filter === ex.bodyPart ||
      filter === ex.category ||
      filter === ex.stretchGroup;
    const q = search.trim();
    const matchSearch =
      !q || [ex.name, ex.bodyPart, ex.equipment, ex.stretchGroup].some((text) => text?.includes(q));
    return matchFilter && matchSearch;
  });

  return (
    <div className="mat-studio">
      <section className="mat-plan">
        <div className="mat-plan-head">
          <div>
            <h2>今日训练组合</h2>
            <div className="mat-kpis">
              <div className="mat-estimate">
                <strong>{clockText(seconds)}</strong>
                <span>预计用时</span>
              </div>
              <div className="mat-estimate">
                <strong>{items.length} 项 / {totalSets} 组</strong>
                <span>训练总量</span>
              </div>
              <div className="mat-estimate">
                <strong>{totalVolume.toLocaleString()} kg</strong>
                <span>总容量</span>
              </div>
            </div>
          </div>
          <div className="mat-head-actions">
            <button
              type="button"
              className={`mat-copy-btn ${copied ? 'is-copied' : ''}`}
              disabled={!items.length}
              onClick={copyWorkoutText}
            >
              {copied ? '已复制今日计划 ✓' : '一键复制训练单'}
            </button>
            <button className="mat-primary" disabled={!items.length} onClick={start}>
              ▶ 开始跟练
            </button>
          </div>
        </div>

        <div className="mat-presets" aria-label="训练方案">
          {allPresets.map((r) => (
            <button key={r.id} aria-pressed={routine.id === r.id} onClick={() => select(r)}>
              {r.name}
            </button>
          ))}
        </div>
        {omitted > 0 && <p role="status">此旧方案有 {omitted} 项不在当前动作库中，本次编排已略过。</p>}
        <div
          className="mat-list"
          onDragOver={dragOver}
          onDrop={drop}
          onDragLeave={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setDropIndex(null);
          }}
        >
          <ol
            data-drop-end={dropIndex === items.length && Boolean(dragSource.current?.exercise)}
            style={{ '--drop-height': (dragSource.current?.height ?? 0) + 'px' }}
          >
            {items.map((item, i) => {
              const ex = byId.get(item.exerciseId);
              if (!ex) return null;
              return (
                <li
                  key={i + '-' + ex.id}
                  data-plan-index={i}
                  data-external-gap={dropIndex === i && Boolean(dragSource.current?.exercise)}
                  data-dragging={dropIndex !== null && dragSource.current?.index === i}
                  style={{ '--tone': ex.color, transform: 'translateY(' + rowShift(i) + 'px)' }}
                >
                  <span
                    className="mat-drag-handle"
                    draggable
                    title="拖动排序"
                    onDragStart={(event) => startDrag(event, { index: i })}
                    onDragEnd={clearDrag}
                  >
                    ⠿
                  </span>
                  <MatPose ex={ex} />
                  <div className="mat-edit">
                    <div className="mat-title-row">
                      <strong>{ex.name}</strong>
                      {ex.bodyPart && <span className="mat-part-tag">{ex.bodyPart}</span>}
                      {ex.equipment && <span className="mat-eq-tag">{ex.equipment}</span>}
                    </div>
                    <div className="mat-fields mat-fields-gym">
                      {[
                        ['sets', '组', 1, 20, 1],
                        ['reps', '次', 1, 100, 1],
                        ['weight', '重量 kg', 0, 400, 2.5],
                        ['rest', '休 s', 0, 300, 15],
                        ['sec', ex.bilateral ? '每侧 s' : '计时 s', 1, 600, 5],
                      ].map(([key, label, min, max, step]) => (
                        <div className="mat-stepper" key={key}>
                          <span>{label}</span>
                          <div className="mat-stepper-control">
                            <button
                              type="button"
                              disabled={(item[key] ?? 0) <= min}
                              aria-label={'减少' + ex.name + label}
                              onClick={() => {
                                const next = Number(item[key] ?? 0) - step;
                                update(
                                  i,
                                  key,
                                  key === 'weight'
                                    ? boundedWeight(next, ex[key] ?? 0, min, max)
                                    : bounded(next, ex[key] ?? 10, min, max),
                                );
                              }}
                            >
                              −
                            </button>
                            <input
                              type="number"
                              inputMode="decimal"
                              step={step}
                              aria-label={ex.name + label}
                              min={min}
                              max={max}
                              value={item[key] ?? (key === 'weight' ? 0 : 10)}
                              onFocus={(e) => e.target.select()}
                              onChange={(e) => update(i, key, e.target.value)}
                              onBlur={() =>
                                update(
                                  i,
                                  key,
                                  key === 'weight'
                                    ? boundedWeight(item[key], ex[key] ?? 0, min, max)
                                    : bounded(item[key], ex[key] ?? 10, min, max),
                                )
                              }
                            />
                            <button
                              type="button"
                              disabled={(item[key] ?? 0) >= max}
                              aria-label={'增加' + ex.name + label}
                              onClick={() => {
                                const next = Number(item[key] ?? 0) + step;
                                update(
                                  i,
                                  key,
                                  key === 'weight'
                                    ? boundedWeight(next, ex[key] ?? 0, min, max)
                                    : bounded(next, ex[key] ?? 10, min, max),
                                );
                              }}
                            >
                              ＋
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="mat-order">
                    <button
                      aria-label={'移除' + ex.name}
                      onClick={() => setItems(items.filter((_, j) => j !== i))}
                    >
                      ×
                    </button>
                  </div>
                </li>
              );
            })}
          </ol>
          <div
            className="mat-drop-tail"
            style={{
              height:
                dropIndex !== null && dragSource.current?.exercise ? dragSource.current.height : undefined,
            }}
          />
          {!items.length && <p>从右侧按部位点「＋」或拖拽添加动作，自由组合今日训练。</p>}
        </div>
        <div className="mat-save">
          {saveName === null ? (
            <>
              <button disabled={!items.length} onClick={() => setSaveName(routine.name)}>
                另存方案
              </button>
              <button type="button" disabled={!items.length} onClick={() => setItems([])}>
                清空列表
              </button>
            </>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                save();
              }}
            >
              <input
                autoFocus
                aria-label="方案名称"
                maxLength={80}
                value={saveName}
                onChange={(e) => setSaveName(e.target.value)}
              />
              <button disabled={!saveName.trim() || !items.length}>保存</button>
              <button type="button" onClick={() => setSaveName(null)}>
                取消
              </button>
            </form>
          )}
        </div>
      </section>

      <aside className="mat-library">
        <div className="mat-library-tabs" role="group" aria-label="跟练工具">
          {['动作库', '提示音'].map((t) => (
            <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>
              {t}
            </button>
          ))}
        </div>
        <div className="mat-library-body">
          {tab === '提示音' ? (
            !session && <SoundPanel sound={sound} change={changeSound} />
          ) : (
            <>
              <input
                type="search"
                aria-label="搜索动作"
                placeholder="搜索动作、部位或器械（如：龙门架、哑铃）"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <div className="mat-presets">
                {filterChips.map((c) => (
                  <button key={c} aria-pressed={filter === c} onClick={() => setFilter(c)}>
                    {c}
                  </button>
                ))}
              </div>
              {filteredExercises.map((ex) => (
                <article
                  key={ex.id}
                  style={{ '--tone': ex.color }}
                  draggable
                  onDragStart={(event) => startDrag(event, { exercise: ex })}
                  onDragEnd={clearDrag}
                >
                  <MatPose ex={ex} />
                  <details>
                    <summary>
                      {ex.name}
                      <small>
                        {ex.bodyPart && ex.bodyPart + ' · '}
                        {ex.equipment ? ex.equipment + ' · ' : ''}
                        {ex.sets} 组 × {ex.reps ?? 10} 次
                        {ex.weight > 0 ? ` · ${ex.weight}kg` : ` · ${ex.sec}秒`}
                      </small>
                    </summary>
                    <p>{ex.how}</p>
                    <p>呼吸　{ex.breath}</p>
                    <p>常见错误　{ex.mistake}</p>
                    <p>{ex.equipment ? '器械：' + ex.equipment : ex.band ? '需要弹力绳' : '自重 / 瑜伽垫'}</p>
                  </details>
                  <button
                    aria-label={'加入' + ex.name}
                    onClick={() => setItems((prev) => [...prev, itemFor(ex)])}
                  >
                    ＋
                  </button>
                </article>
              ))}
            </>
          )}
        </div>
      </aside>
      {session && <WorkoutPlayer phases={session} sound={sound} bank={audio.current} onFinish={finish} />}
    </div>
  );
}
