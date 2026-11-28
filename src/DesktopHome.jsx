import { useEffect, useLayoutEffect, useState } from 'react';
import { dayKey, humanDuration, sumDay } from './records.js';
import { loadLocal, STORAGE_KEY } from './state.js';
import skills from '../desktop/skills.json';
import { SkillCalendar } from './SkillCalendar.jsx';
import { hour, learningMilestones, minute, reachedMilestoneHours } from './learning-milestones.js';
import { celebrateMilestone } from './milestone-celebration.js';
import { icon } from './ui/icons.js';
import { PerfumeryStudio } from './components/perfumery/PerfumeryStudio.jsx';
import { FitnessStudio } from './components/fitness/FitnessStudio.jsx';
import { DesktopPageLayout } from './components/shell/DesktopPageLayout.jsx';
import kiloHourLogo from '../assets/kilohour.svg';
import './desktop-home.css';

const dateLabel = date => new Date(date).toLocaleDateString('zh-CN');
const topicColors = ['#fda16f', '#e7889e', '#75ccaa', '#b19af5', '#79b9f5', '#f2d16d'];
const topics = skills.map((topic, i) => ({ ...topic, color: topicColors[i % topicColors.length] }));

function legacyRecipes() {
  try {
    const saved = JSON.parse(localStorage.getItem('fretly_perfume_recipes'));
    return Array.isArray(saved) ? saved : undefined;
  } catch {
    return undefined;
  }
}

function localGuitar() {
  const state = loadLocal();
  return { updatedAt: state.updatedAt ?? 0, state };
}

function activityStreak(activity, now) {
  const date = new Date(now);
  date.setHours(12, 0, 0, 0);
  if (!activity[dayKey(date)]) date.setDate(date.getDate() - 1);
  let days = 0;
  while (activity[dayKey(date)]) {
    days++;
    date.setDate(date.getDate() - 1);
  }
  return days;
}

function LearningFeedback({ totalMs, todayMs, todayTopics, streak, next, reached, days, elapsedHours, hasStartTime }) {
  const remaining = next && Math.ceil((next.goal - totalMs) / minute) * minute;

  return (
    <section className="th-feedback" aria-label="学习反馈">
      <div className="th-feedback-stats">
        <div className="th-clock th-stat-streak">
          <span>连续打卡</span>
          <strong>{streak} <em>天</em></strong>
          <small className={todayMs > 0 ? 'is-active' : ''}>
            {todayMs > 0 ? '今日已打卡' : '今日待打卡'}
          </small>
        </div>
        <div className="th-clock">
          <span>今天已学</span>
          <strong>{humanDuration(todayMs)}</strong>
          <small>{todayTopics.length > 0 ? `点亮 ${todayTopics.length} 个模块` : '今日待点亮'}</small>
        </div>
        <div className="th-clock">
          <span>累计学习</span>
          <strong>{humanDuration(totalMs)}</strong>
          {next && <small>距下阶段还差 {humanDuration(remaining)}</small>}
        </div>
      </div>
      <div className="th-milestone">
        <div className="th-milestone-head">
          <strong>{next ? <a href={`#th-milestone-${next.hours}`}>下个里程碑 · {next.hours} 小时 ↓</a> : '你做到了'}</strong>
          {next && reached && <span className="th-milestone-reached">已达成 {reached.hours} 小时</span>}
        </div>
        {next && <progress className="th-meter" max={next.goal} value={totalMs} aria-label="下个里程碑进度" />}
      </div>
      {hasStartTime && <small className="th-first-open">首次打开至今 · {days} 天 {elapsedHours} 小时</small>}
    </section>
  );
}

function MilestoneHistory({ milestones, next, skillLog, totalMs }) {
  const completedByDay = new Map();
  for (const entry of skillLog) {
    if (!entry.done) continue;
    const date = dayKey(new Date(entry.at));
    if (!completedByDay.has(date)) completedByDay.set(date, new Set());
    completedByDay.get(date).add(entry.task);
  }

  const reachedCount = milestones.filter(m => m.reached).length;
  const groups = [];
  let pendingCheckpoints = [];
  for (const stage of milestones) {
    if (stage.label) {
      if (pendingCheckpoints.length) {
        groups.push({ kind: 'checkpoints', items: pendingCheckpoints });
        pendingCheckpoints = [];
      }
      groups.push({ kind: 'major', stage });
    } else {
      pendingCheckpoints.push(stage);
    }
  }
  if (pendingCheckpoints.length) groups.push({ kind: 'checkpoints', items: pendingCheckpoints });

  const topicColorMap = {
    '吉他': '#fda16f',
    '香味实验室': '#b19af5',
    '健身': '#75ccaa',
    '摄影': '#e7889e',
    '审美': '#79b9f5',
    '穿搭': '#f2d16d',
  };

  return (
    <section className="th-achievements" aria-labelledby="th-achievements-title">
      <div className="th-stage-header th-achievements-head">
        <div>
          <h2 id="th-achievements-title">阶段打卡 · 千时征途</h2>
          <small>用时从首条有日期的练习记录算起，含休息日 · 每个节点对应真实可验收能力</small>
        </div>
        <div className="th-achievements-summary">
          <span className="th-ach-pill">已点亮 <strong>{reachedCount}</strong> / {milestones.length} 节点</span>
          {next && <span className="th-ach-pill is-next">下一目标：<strong>{next.hours} 小时</strong>（{Math.min(99, Math.floor((totalMs / (next.hours * hour)) * 100))}%）</span>}
        </div>
      </div>

      <ol className="th-achievement-list">
        {groups.map((group, idx) => {
          if (group.kind === 'checkpoints') {
            const groupReached = group.items.filter(c => c.reached).length;
            return (
              <li key={`cp-${idx}`} className="th-checkpoint-band">
                <span className="th-achievement-dot" aria-hidden="true" />
                <div className="th-checkpoint-strip" aria-label="过渡里程碑节点">
                  <span className="th-cp-title">中间刻度（{groupReached}/{group.items.length}）</span>
                  <div className="th-cp-chips">
                    {group.items.map(cp => (
                      <span
                        key={cp.hours}
                        id={`th-milestone-${cp.hours}`}
                        className={`th-cp-chip${cp.reached ? ' is-reached' : ''}${cp === next ? ' is-next' : ''}`}
                        title={cp.date ? `${cp.date} 达成` : cp === next ? '下一目标' : '待达成'}
                      >
                        {cp.hours}h{cp.reached ? ' ✓' : ''}
                      </span>
                    ))}
                  </div>
                </div>
              </li>
            );
          }

          const { stage } = group;
          const isNext = stage === next;
          const pct = stage.reached ? 100 : Math.min(99, Math.round((totalMs / (stage.hours * hour)) * 100));

          return (
            <li key={stage.hours} id={`th-milestone-${stage.hours}`}
              className={`th-major-milestone ${stage.reached ? 'is-reached' : ''} ${isNext ? 'is-current-next' : ''}`}
              aria-current={isNext ? 'step' : undefined}>
              <span className="th-achievement-icon" aria-hidden="true"
                dangerouslySetInnerHTML={{ __html: icon(stage.icon || 'sprout', { size: 20 }) }} />
              <div className="th-achievement-time">
                <strong>{stage.hours} <span>小时</span></strong>
                {stage.date ? (
                  <small className="th-time-done"><time dateTime={stage.date}>{stage.date}</time> · {stage.elapsedDays === 0 ? '当天达成' : `用时 ${stage.elapsedDays} 天`}</small>
                ) : (
                  <small className={isNext ? 'th-time-next' : ''}>
                    {stage.reached ? '已达成 · 日期未记录' : isNext ? `冲刺中 · 已完成 ${pct}%` : '待解锁'}
                  </small>
                )}
                {!stage.reached && (
                  <progress className="th-meter th-stage-meter" max={stage.hours * hour} value={Math.min(totalMs, stage.hours * hour)} />
                )}
              </div>
              <div className="th-achievement-content th-milestone-card">
                <div className="th-milestone-card-head">
                  <h3>{stage.label}</h3>
                  <span className={`th-stage-status ${stage.reached ? 'done' : isNext ? 'active' : ''}`}>
                    {stage.reached ? '已达成' : isNext ? '当前目标' : `${stage.hours}h`}
                  </span>
                </div>
                {stage.reference && <p className="th-achievement-reference">
                  {stage.reference.text}{' '}
                  <a href={stage.reference.url} target="_blank" rel="noreferrer">{stage.reference.source} ↗</a>
                </p>}
                {stage.takeaways && <dl className="th-takeaway-grid" aria-label="可练到的能力">
                  {stage.takeaways.map(([topic, detail]) => (
                    <div key={topic} className="th-takeaway-item" style={{ '--t-color': topicColorMap[topic] || '#e8b765' }}>
                      <dt><i aria-hidden="true" />{topic}</dt>
                      <dd>{detail}</dd>
                    </div>
                  ))}
                </dl>}
                {stage.hours !== 1000 && completedByDay.has(stage.date) && <p className="th-achievement-record">
                  <strong>达成当天完成</strong> {[...completedByDay.get(stage.date)].join('、')}
                </p>}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function ModuleProgress({ topic, ms }) {
  const hours = topic.hours;
  const goal = hours * hour;
  return (
    <div className="th-module-progress" style={{ '--topic-color': topic.color }}>
      <div><strong>已学 {humanDuration(ms)}</strong><span>预计 {hours} 小时</span></div>
      <progress className="th-meter" max={goal} value={Math.min(ms, goal)} aria-label={`${topic.name}学习时长`} />
    </div>
  );
}

export function DesktopHome({ destination }) {
  const desktop = window.fretlyDesktop;
  const [state, setState] = useState(loadLocal);
  const [library, setLibrary] = useState(null);
  const [error, setError] = useState('');
  const [backupMessage, setBackupMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState(null);
  const [sessionFeedback, setSessionFeedback] = useState(null);
  const [now, setNow] = useState(Date.now);
  const isHome = destination.id === 'overview';

  useLayoutEffect(() => {
    document.documentElement.classList.remove('booting');
    const splash = document.getElementById('splash');
    if (!splash) return undefined;
    const hideTimer = setTimeout(() => {
      splash.classList.add('leaving');
      splash.addEventListener('transitionend', () => splash.remove(), { once: true });
      setTimeout(() => splash.remove(), 380);
    }, 950);
    return () => clearTimeout(hideTimer);
  }, []);

  useEffect(() => {
    Promise.all([desktop.overview(legacyRecipes()), fetch('./api/state').then(response => {
      if (!response.ok) throw new Error('进度读取失败');
      return response.json();
    })]).then(([overview, saved]) => {
      setLibrary(overview);
      setState(local => saved.state && (saved.updatedAt ?? 0) >= (local.updatedAt ?? 0) ? saved.state : local);
    }).catch(error => setError(error.message));
  }, [desktop]);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);

  // 摄影作品大图弹窗优先支持 Esc 退出
  useEffect(() => {
    if (!selected) return;
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        event.stopPropagation();
        setSelected(null);
      }
    }
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [selected]);

  async function run(action) {
    setError('');
    setBackupMessage('');
    setBusy(true);
    try { await action(); }
    catch (error) { setError(error.message); }
    finally { setBusy(false); }
  }

  const practiceMs = Object.values(state.daily ?? {}).reduce((total, day) => total + sumDay(day), 0);
  const lessons = Object.values(state.studyProgress ?? {});
  const studyMs = lessons.reduce((total, lesson) => total + (lesson.ms ?? 0), 0);
  const skillLog = library?.skillLog ?? [];
  const guitarMs = practiceMs + studyMs;
  const skillTotals = {};
  for (const entry of skillLog) {
    skillTotals[entry.skill] = (skillTotals[entry.skill] ?? 0) + entry.minutes * minute;
  }
  const totalMs = guitarMs + sumDay(skillTotals);
  const milestoneHours = library ? reachedMilestoneHours(totalMs) : null;
  useEffect(() => {
    if (milestoneHours !== null) celebrateMilestone(milestoneHours).catch(console.error);
  }, [milestoneHours]);
  const images = library?.photos ?? [];
  const firstOpenedAt = library?.firstOpenedAt;
  const hasStartTime = Number.isFinite(firstOpenedAt) && firstOpenedAt > 0;
  const elapsed = hasStartTime ? Math.max(0, now - firstOpenedAt) : 0;
  const days = Math.floor(elapsed / 86_400_000);
  const elapsedHours = Math.floor(elapsed / hour) % 24;

  const activity = {};
  function record(day, topic, ms) {
    if (ms <= 0) return;
    const totals = activity[day] ??= {};
    totals[topic] = (totals[topic] ?? 0) + ms;
  }
  for (const [day, slots] of Object.entries(state.daily ?? {})) record(day, 'guitar', sumDay(slots));
  for (const lesson of lessons) {
    for (const [day, ms] of Object.entries(lesson.daily ?? {})) record(day, 'guitar', ms);
  }
  for (const entry of skillLog) record(dayKey(new Date(entry.at)), entry.skill, entry.minutes * minute);
  const today = activity[dayKey(new Date(now))];
  const todayMs = sumDay(today);
  const todayTopics = topics.filter(topic => today?.[topic.id] > 0);
  const milestones = isHome ? learningMilestones(activity, totalMs) : [];
  const nextMilestone = milestones.find(stage => !stage.reached);
  const reachedMilestone = milestones.findLast(stage => stage.reached);
  const streak = isHome ? activityStreak(activity, now) : 0;

  function logSession(event, skill) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const minutes = Number(fields.get('minutes'));
    const done = fields.has('done');
    const task = fields.get('task');
    run(async () => {
      const entries = await desktop.addSkillSession({
        skill, task, minutes, note: fields.get('note'), done,
      });
      setLibrary(current => ({ ...current, skillLog: entries }));
      setNow(Date.now());
      setSessionFeedback({ minutes, task, done });
      form.reset();
    });
  }

  const isPerfumery = destination.id === 'perfumery';
  const isFitness = destination.id === 'fitness';
  const skillRecords = (
    <div className="th-skills">
      {topics.filter(skill => skill.id === destination.id).map(skill => {
        const entries = skillLog.filter(entry => entry.skill === skill.id).slice().reverse();
        const done = new Set(entries.filter(entry => entry.done && skill.tasks.includes(entry.task)).map(entry => entry.task));
        return (
          <section key={skill.id} className="th-module" id={`skill-${skill.id}`}>
            <ModuleProgress topic={skill} ms={skillTotals[skill.id] ?? 0} />
            {done.size > 0 && <p>已完成 {done.size} / {skill.tasks.length} 项任务</p>}
            {skill.id === 'photography' && <a className="th-portfolio-link" href="#photo-portfolio">作品集 ↓</a>}
            <details className="th-log">
              <summary>＋ 打卡</summary>
              <form onSubmit={event => logSession(event, skill.id)}>
                <label>任务<select name="task">{skill.tasks.map(task => <option key={task}>{task}</option>)}</select></label>
                <label>练习分钟<input name="minutes" type="number" min="1" max="1440" required /></label>
                <label>成果或卡点<textarea name="note" maxLength={1000} rows={2} /></label>
                <label className="th-check"><input name="done" type="checkbox" /> 这项任务已经完成</label>
                <button disabled={!library || busy}>保存练习</button>
              </form>
            </details>
            <div role="status">
              {sessionFeedback && <p className="th-session-feedback" style={{ '--topic-color': skill.color }}>
                ✓ 已记录 {sessionFeedback.minutes} 分钟
                {sessionFeedback.done && ` · 已完成「${sessionFeedback.task}」`}
              </p>}
            </div>
            {!isPerfumery && !isFitness && entries.length > 0 && <ol className="th-timeline">{entries.map(entry => (
              <li key={entry.id}>
                <time dateTime={new Date(entry.at).toISOString()}>{dateLabel(entry.at)}</time>
                <strong>{entry.task} · {entry.minutes} 分钟{entry.done && ' · 已完成'}</strong>
                {entry.note && <p>{entry.note}</p>}
              </li>
            ))}</ol>}
          </section>
        );
      })}
    </div>
  );

  // 1. 香味实验室专属全屏高定工坊（内部已完整封装 DesktopPageLayout 统一顶栏与 Esc 退出）
  if (isPerfumery) {
    return (
      <>
        {library ? (
          <PerfumeryStudio
            records={skillRecords}
            recordEntries={skillLog.filter(entry => entry.skill === 'perfumery').reverse()}
            recipes={library.recipes ?? []}
            onSaveRecipes={async recipes => {
              const saved = await desktop.saveRecipes(recipes);
              setLibrary(current => ({ ...current, recipes: saved }));
            }}
            onLogTime={(minutes, task, note = '') => {
              run(async () => {
                if (desktop?.addSkillSession) {
                  const entries = await desktop.addSkillSession({
                    skill: 'perfumery',
                    task: task || '调香练习',
                    minutes,
                    note,
                    done: true,
                  });
                  setLibrary(current => ({ ...current, skillLog: entries }));
                }
                setNow(Date.now());
                setSessionFeedback({ minutes, task, done: true });
              });
            }}
          />
        ) : (
          <DesktopPageLayout title="香味实验室" subtitle="正在读取嗅觉档案…">
            <p className="ps-loading" role="status">正在读取调香记录…</p>
          </DesktopPageLayout>
        )}
        {error && <div className="th-error" role="alert">{error}<button onClick={() => setError('')}>关闭</button></div>}
      </>
    );
  }

  // 2. 健身与 3D 人体解剖学高定殿堂（内部已完整封装 DesktopPageLayout 统一顶栏与 Esc 退出）
  if (isFitness) {
    return (
      <>
        {library ? (
          <FitnessStudio
            records={skillRecords}
            onLogTime={(minutes, task, note = '') => {
              run(async () => {
                if (desktop?.addSkillSession) {
                  const entries = await desktop.addSkillSession({
                    skill: 'fitness',
                    task: task || '动作模式训练',
                    minutes,
                    note,
                    done: true,
                  });
                  setLibrary(current => ({ ...current, skillLog: entries }));
                }
                setNow(Date.now());
                setSessionFeedback({ minutes, task, done: true });
              });
            }}
          />
        ) : (
          <DesktopPageLayout title="演武场">
            <p className="ps-loading" role="status">正在读取训练记录…</p>
          </DesktopPageLayout>
        )}
        {error && <div className="th-error" role="alert">{error}<button onClick={() => setError('')}>关闭</button></div>}
      </>
    );
  }

  // 3. 其它非首页子页面（摄影、资料库、审美、穿搭）：统一封装 DesktopPageLayout 顶栏与 Esc 退出
  if (!isHome) {
    return (
      <DesktopPageLayout
        title={destination.label}
        subtitle={
          destination.id === 'photography'
            ? '光影档案与作品集'
            : destination.id === 'library'
            ? '数据备份与迁移管理'
            : '核心训练与打卡记录'
        }
        headerActions={
          destination.id === 'photography' ? (
            <button
              className="btn btn-outline-light"
              disabled={busy}
              onClick={() =>
                run(async () => {
                  setLibrary(await desktop.choosePhotos());
                  setSelected(null);
                })
              }
            >
              {library?.photoFolder ? '更换作品文件夹' : '选择作品文件夹'}
            </button>
          ) : null
        }
      >
        <div className="th-content">
          {skillRecords}
          {destination.id === 'photography' && (
            <section className="th-portfolio" id="photo-portfolio">
              <div className="th-section-head">
                <h2>摄影作品集</h2>
              </div>
              {images.length ? (
                <div className="th-photos">
                  {images.map(photo => (
                    <button key={photo.url} onClick={() => setSelected(photo)}>
                      <img src={photo.url} alt={photo.name} loading="lazy" />
                      <span>{new Date(photo.date).toLocaleDateString('zh-CN')}</span>
                    </button>
                  ))}
                </div>
              ) : null}
              {selected && (
                <dialog open className="th-photo-detail">
                  <button onClick={() => setSelected(null)}>关闭照片</button>
                  <img src={selected.url} alt={selected.name} />
                </dialog>
              )}
            </section>
          )}
          {destination.id === 'library' && (
            <section className="th-library">
              <p>{library?.library ?? '正在读取资料库…'}</p>
              <button
                disabled={!library || busy}
                onClick={() =>
                  run(async () => {
                    const file = await desktop.exportLibrary(localGuitar());
                    if (file) setBackupMessage(`已导出到 ${file}`);
                  })
                }
              >
                导出 JSON 备份
              </button>
              <button
                disabled={!library || busy}
                onClick={() =>
                  run(async () => {
                    const restored = await desktop.importLibrary(localGuitar());
                    if (!restored) return;
                    localStorage.setItem(STORAGE_KEY, JSON.stringify(restored.guitar.state));
                    setState(restored.guitar.state);
                    setLibrary(await desktop.overview());
                    setBackupMessage(`已恢复资料库。导入前的备份位于 ${restored.previousFile}`);
                  })
                }
              >
                导入 JSON 备份
              </button>
              <button
                disabled={!library || busy}
                onClick={() =>
                  run(async () => {
                    const message = await desktop.openLibrary();
                    if (message) throw new Error(message);
                  })
                }
              >
                打开资料库
              </button>
              <button
                disabled={!library || busy}
                onClick={() =>
                  run(async () => {
                    await desktop.moveLibrary();
                    setLibrary(await desktop.overview());
                  })
                }
              >
                迁移资料库
              </button>
              {backupMessage && <p role="status">{backupMessage}</p>}
            </section>
          )}
        </div>
        {error && (
          <div className="th-error" role="alert">
            {error}
            <button onClick={() => setError('')}>关闭</button>
          </div>
        )}
      </DesktopPageLayout>
    );
  }

  // 3. 首页总览（Overview）
  return (
    <main className="th-home th-overview">
      <div className="th-home-toolbar th-window-toolbar">
        <div className="th-home-brand">
          <img src={kiloHourLogo} alt="1000 小时" className="th-brand-logo" width="28" height="28" />
          <div className="th-brand-naming">
            <span className="th-brand-title">1000 小时<i>.</i></span>
            <span className="th-brand-tag">KILOHOUR</span>
          </div>
        </div>
        <div className="th-home-toolbar-right">
          <a href="?space=library">资料库</a>
        </div>
      </div>
      <div className="th-content">
        <section className="th-hero">
          <div className="th-hero-lead">
            <div className="th-hero-brand-badge">
              <img src={kiloHourLogo} alt="1000 小时" width="28" height="28" className="th-hero-logo" />
              <span className="th-hero-badge-text">KILOHOUR · 1000 小时核心工坊</span>
            </div>
            <div className="th-hero-title">
              <h1>一万小时？<em>去他妈的。</em></h1>
            </div>
          </div>
          <LearningFeedback totalMs={totalMs} todayMs={todayMs} todayTopics={todayTopics}
            streak={streak} next={nextMilestone} reached={reachedMilestone}
            days={days} elapsedHours={elapsedHours} hasStartTime={hasStartTime} />
        </section>

        <section className="th-stage-section" aria-label="核心训练模块">
          <div className="th-stage-header">
            <h2>核心训练模块</h2>
          </div>
          <nav className="th-summary" aria-label="进入学习模块">
            {topics.map(topic => {
              const ms = topic.id === 'guitar' ? guitarMs : (skillTotals[topic.id] ?? 0);
              const todayTopicMs = today?.[topic.id];
              const href = topic.id === 'guitar' ? '?practice' : `?space=${topic.id}`;
              return <a className="th-summary-card" key={topic.id} href={href} style={{ '--topic-color': topic.color }}>
                <div className="th-card-top">
                  <div className="th-module-heading">
                    <i aria-hidden="true" className="th-card-dot" style={{ background: topic.color }} />
                    <strong className="th-module-name">{topic.name}</strong>
                  </div>
                  {todayTopicMs > 0 && (
                    <span className="th-card-badge" style={{ color: topic.color }}>今天 +{humanDuration(todayTopicMs)}</span>
                  )}
                </div>
                <ModuleProgress topic={topic} ms={ms} />
                <div className="th-card-footer">
                  <span>{topic.id === 'guitar' ? '进入吉他练习台' : '进入打卡记录'}</span>
                  <span className="th-open" aria-hidden="true">›</span>
                </div>
              </a>;
            })}
          </nav>
        </section>

        <section className="th-dashboard">
          <SkillCalendar topics={topics} activity={activity} today={now} streak={streak} />
        </section>
        <MilestoneHistory milestones={milestones} next={nextMilestone} skillLog={skillLog} totalMs={totalMs} />
      </div>
      {error && <div className="th-error" role="alert">{error}<button onClick={() => setError('')}>关闭</button></div>}
    </main>
  );
}
