import React, { Component, useState, useEffect, useMemo, useRef } from 'react';
import { DesktopPageLayout } from '../shell/DesktopPageLayout.jsx';

class FitnessWorkspaceBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: 32, color: '#fca5a5', background: '#0f1114', height: '100%' }}>
          <h3 style={{ margin: '0 0 10px', color: '#f9fafb' }}>当前模块渲染异常</h3>
          <pre style={{ whiteSpace: 'pre-wrap', fontSize: 13, color: '#fecaca' }}>
            {this.state.error?.stack || this.state.error?.message || String(this.state.error)}
          </pre>
          <button
            type="button"
            className="ch1-nav-btn is-primary"
            onClick={() => this.setState({ error: null })}
          >
            重新加载模块
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
import {
  FITNESS_RANKS,
  FITNESS_ACHIEVEMENTS,
  FITNESS_MODULES,
} from '../../fitness/fitness-data.js';
import { CHAPTER1_LESSONS } from '../../fitness/anatomy-chapter1-courses.js';
import { CHAPTER2_LESSONS } from '../../fitness/anatomy-chapter2-courses.js';
import { FitnessIcon } from './FitnessIcons.jsx';
import { AnatomyViewer3D } from './AnatomyViewer3D.jsx';
import { WorkoutStudio } from './WorkoutStudio.jsx';
import { FitnessCourse } from './FitnessCourse.jsx';
import { FitnessDashboard } from './FitnessDashboard.jsx';
import './fitness.css';

/**
 * 健身与人体解剖学：高定 3D 训练与运动生理学殿堂
 * 统一集成 DesktopPageLayout 顶栏、全屏支持与 Esc 退出
 */
export function FitnessStudio({ records, onLogTime }) {
  // 当前视图：anatomy (3D人体解剖), workout (动作工坊与跟练), curriculum (系统课), dashboard (因果图与仪表盘), achievements (勋章墙)
  const [view, setView] = useState('anatomy');

  // 当前 3D 解剖选中的肌肉 ID
  const [selectedMuscleId, setSelectedMuscleId] = useState('');

  // 自定义训练方案列表（持久化至 localStorage）
  const [customRoutines, setCustomRoutines] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('fitness_custom_routines'));
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  // 已完成的系统课模块 ID
  const [completedModuleIds, setCompletedModuleIds] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('fitness_modules_completed'));
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  // 经验值与段位
  const [exp, setExp] = useState(() => {
    try {
      const saved = localStorage.getItem('fitness_exp');
      return saved ? parseInt(saved, 10) : 120;
    } catch {
      return 120;
    }
  });

  // 已解锁成就
  const [unlockedAchievements, setUnlockedAchievements] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('fitness_achievements'));
      return Array.isArray(saved) ? saved : ['ach_first_explore'];
    } catch {
      return ['ach_first_explore'];
    }
  });

  // 状态反馈 Toast & 成就分类筛选
  const [status, setStatus] = useState('');
  const [achFilter, setAchFilter] = useState('全部');
  useEffect(() => {
    if (!status) return;
    const timer = setTimeout(() => setStatus(''), 4000);
    return () => clearTimeout(timer);
  }, [status]);

  // 保存自定义方案
  const handleSaveCustomRoutines = routines => {
    setCustomRoutines(routines);
    try {
      localStorage.setItem('fitness_custom_routines', JSON.stringify(routines));
    } catch {
      // ignore
    }
    unlockAchievement('ach_custom_routine');
    setStatus('成功保存私人训练方案至本地库！');
  };

  // 经验值增长
  const gainExp = (amount, reason) => {
    setExp(curr => {
      const nextExp = curr + amount;
      try {
        localStorage.setItem('fitness_exp', String(nextExp));
      } catch {
        // ignore
      }
      return nextExp;
    });
    if (reason) {
      setStatus(`体能与解剖造诣提升！+${amount} EXP （${reason}）`);
    }
  };

  const achievementsRef = useRef(unlockedAchievements);

  // 解锁成就
  const unlockAchievement = achId => {
    if (achievementsRef.current.includes(achId)) return;
    const ach = FITNESS_ACHIEVEMENTS.find(a => a.id === achId);
    if (!ach) return;
    const next = [...achievementsRef.current, achId];
    achievementsRef.current = next;
    setUnlockedAchievements(next);
    try {
      localStorage.setItem('fitness_achievements', JSON.stringify(next));
    } catch {
      // ignore
    }
    gainExp(ach.exp, `解锁成就：${ach.name}`);
  };

  const completedRef = useRef(completedModuleIds);

  // 模块通关
  const handleCompleteModule = modId => {
    if (completedRef.current.includes(modId)) return false;
    const next = [...completedRef.current, modId];
    try {
      localStorage.setItem('fitness_modules_completed', JSON.stringify(next));
    } catch {
      setStatus('课程进度保存失败，请检查存储空间后重试。');
      return false;
    }
    completedRef.current = next;
    setCompletedModuleIds(next);
    if (modId === CHAPTER1_LESSONS[0].id) {
      unlockAchievement('ach_ch1_start');
    }
    if (CHAPTER1_LESSONS.every(l => next.includes(l.id))) {
      unlockAchievement('ach_ch1_master');
    }
    if (CHAPTER2_LESSONS.every(l => next.includes(l.id))) {
      unlockAchievement('ach_ch2_master');
    }
    if (FITNESS_MODULES.every(mod => next.includes(mod.id))) {
      unlockAchievement('ach_feynman_master');
      unlockAchievement('ach_system_integrated');
    }
    return true;
  };

  // 计算当前段位
  const rankInfo = useMemo(() => {
    let current = FITNESS_RANKS[0];
    let next = FITNESS_RANKS[1];

    for (let i = FITNESS_RANKS.length - 1; i >= 0; i--) {
      if (exp >= FITNESS_RANKS[i].minExp) {
        current = FITNESS_RANKS[i];
        next = FITNESS_RANKS[i + 1] || null;
        break;
      }
    }

    const min = current.minExp;
    const max = next ? next.minExp : current.minExp + 300;
    const progress = Math.min(100, Math.max(0, Math.round(((exp - min) / (max - min)) * 100)));

    return { ...current, next, progress, exp };
  }, [exp]);

  // 从 3D 解剖点击“加入训练”
  const handleAddExerciseFromAnatomy = (exName, muscleId) => {
    setStatus(`已将「${exName}」加入训练配置流，正在前往训练工坊！`);
    unlockAchievement('ach_first_explore');
    if (['transversus_abdominis', 'pelvic_floor', 'diaphragm', 'multifidus'].includes(muscleId)) {
      unlockAchievement('ach_deep_core');
    }
    setView('workout');
  };

  const navTabs = [
    { id: 'anatomy', label: '解剖', icon: 'anatomy' },
    { id: 'workout', label: '跟练', icon: 'dumbbell' },
    { id: 'curriculum', label: '课程', icon: 'book' },
    { id: 'dashboard', label: '体测', icon: 'chart' },
    { id: 'achievements', label: '成就', icon: 'award' },
  ];
  const activeTab = navTabs.find(item => item.id === view);

  return (
    <DesktopPageLayout
      title="健身"
      className="fit-studio-page"
      centerContent={
        <nav className="th-module-nav" aria-label="健身模块">
          {navTabs.map(item => (
            <button
              key={item.id}
              type="button"
              aria-current={view === item.id ? 'true' : undefined}
              onClick={() => { setView(item.id); setStatus(''); }}
            >
              <FitnessIcon name={item.icon} size={16} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      }
    >
      {status && (
        <div className="fit-toast-bar" role="status">
          <FitnessIcon name="sparkle" size={15} />
          {status}
        </div>
      )}
      <section key={view} className={`fit-workspace fit-workspace-${view}`} aria-label={activeTab.label} tabIndex={0}>
        <FitnessWorkspaceBoundary key={view}>
        {/* 1. 3D 人体解剖台 */}
        {view === 'anatomy' && (
          <AnatomyViewer3D
            selectedMuscleId={selectedMuscleId}
            onSelectMuscle={id => {
              setSelectedMuscleId(id);
              if (id) unlockAchievement('ach_first_explore');
              if (['transversus_abdominis', 'pelvic_floor', 'diaphragm', 'multifidus'].includes(id)) {
                unlockAchievement('ach_deep_core');
              }
            }}
            onAddExerciseToWorkout={handleAddExerciseFromAnatomy}
          />
        )}

        {/* 2. 动作模式与跟练工坊 */}
        {view === 'workout' && (
          <WorkoutStudio
            customRoutines={customRoutines}
            onSaveCustomRoutines={handleSaveCustomRoutines}
            onLogTime={onLogTime}
            onGainExp={(amt, reason) => {
              unlockAchievement('ach_first_workout');
              gainExp(amt, reason);
            }}
          />
        )}

        {/* 3. 系统科学课程 */}
        {view === 'curriculum' && (
          <FitnessCourse
            completedModuleIds={completedModuleIds}
            onCompleteModule={handleCompleteModule}
            onGainExp={gainExp}
          />
        )}

        {/* 4. 因果图与身体客观基线仪表盘 */}
        {view === 'dashboard' && (
          <FitnessDashboard
            records={records}
            onRecordSaved={count => {
              unlockAchievement('ach_baseline_first');
              if (count >= 3) unlockAchievement('ach_baseline_streak');
            }}
          />
        )}

        {/* 5. 体能成就勋章墙 */}
        {view === 'achievements' && (
          <div className="fit-achievements-view">
            <div className="ach-hero-banner">
              <div className="ach-hero-icon">
                <FitnessIcon name="award" size={44} color="#f59e0b" />
              </div>
              <div className="ach-hero-info">
                <h2>{rankInfo.title} · {rankInfo.en}</h2>
                <p className="ach-hero-desc">{rankInfo.desc}</p>
                <div className="ach-hero-exp-row">
                  <span>当前造诣: <strong>{rankInfo.exp} EXP</strong></span>
                  <span>{rankInfo.next ? `距离下个段位【${rankInfo.next.title}】还需 ${rankInfo.next.minExp - rankInfo.exp} EXP` : '已达成传奇调控大师'}</span>
                </div>
                <div className="ach-progress-bar">
                  <div className="ach-progress-fill" style={{ width: `${rankInfo.progress}%` }}></div>
                </div>
              </div>
            </div>

            {/* 4阶晋阶天梯 */}
            <div className="ach-ladder-grid">
              {FITNESS_RANKS.map(r => {
                const reached = rankInfo.exp >= r.minExp;
                const isCurrent = rankInfo.level === r.level;
                return (
                  <div key={r.level} className={`ach-ladder-step ${reached ? 'is-reached' : ''} ${isCurrent ? 'is-current' : ''}`}>
                    <div className="ach-ladder-top">
                      <span>LV.{r.level}</span>
                      <strong>{r.minExp} EXP</strong>
                    </div>
                    <h4>{r.title}</h4>
                    <p>{r.desc}</p>
                  </div>
                );
              })}
            </div>

            <div className="ach-toolbar-row">
              <h3 className="ach-section-title" style={{ margin: 0 }}>
                <FitnessIcon name="award" size={18} style={{ marginRight: 8, verticalAlign: '-3px' }} />
                运动生理学殿堂成就勋章 ({unlockedAchievements.length} / {FITNESS_ACHIEVEMENTS.length})
              </h3>
              <div className="bio-atlas-seg">
                {['全部', '课程体系', '跟练实战', '体测基线', '解剖探索'].map(cat => (
                  <button
                    key={cat}
                    type="button"
                    className={achFilter === cat ? 'is-active' : ''}
                    onClick={() => setAchFilter(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="ach-badges-grid">
              {FITNESS_ACHIEVEMENTS.filter(a => achFilter === '全部' || a.category === achFilter).map(ach => {
                const isUnlocked = unlockedAchievements.includes(ach.id);
                return (
                  <div key={ach.id} className={`ach-card ${isUnlocked ? 'unlocked' : 'locked'}`}>
                    <div className="ach-card-icon">
                      <FitnessIcon name={ach.badge || 'award'} size={28} color={isUnlocked ? '#fbbf24' : 'rgba(255, 255, 255, 0.2)'} />
                    </div>
                    <div className="ach-card-body">
                      <div className="ach-card-top">
                        <h4 className="ach-name">{ach.name}</h4>
                        <span className="ach-exp-tag">+{ach.exp} EXP</span>
                      </div>
                      <p className="ach-desc">{ach.desc}</p>
                      <div className="ach-card-foot">
                        <span className={`ach-status-badge ${isUnlocked ? 'status-unlocked' : 'status-locked ps-lock-dim'}`}>
                          {isUnlocked ? (
                            <>
                              <FitnessIcon name="check" size={12} style={{ marginRight: 4, verticalAlign: '-1px' }} />
                              已解锁
                            </>
                          ) : (
                            <>
                              <FitnessIcon name="lock" size={12} style={{ marginRight: 4, verticalAlign: '-1px' }} />
                              待达成
                            </>
                          )}
                        </span>
                        {ach.category && <span className="ach-cat-pill">{ach.category}</span>}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
        </FitnessWorkspaceBoundary>
      </section>
    </DesktopPageLayout>
  );
}
