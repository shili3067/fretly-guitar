import React, { useState, useEffect, useMemo, useRef } from 'react';
import { DesktopPageLayout } from '../shell/DesktopPageLayout.jsx';
import {
  FITNESS_RANKS,
  FITNESS_ACHIEVEMENTS,
  FITNESS_MODULES,
} from '../../fitness/fitness-data.js';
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

  // 状态反馈 Toast
  const [status, setStatus] = useState('');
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
            onGainExp={gainExp}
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
          <FitnessDashboard records={records} />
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

            <h3 className="ach-section-title">
              <FitnessIcon name="award" size={18} style={{ marginRight: 8, verticalAlign: '-3px' }} />
              运动生理学殿堂成就勋章 ({unlockedAchievements.length} / {FITNESS_ACHIEVEMENTS.length})
            </h3>

            <div className="ach-badges-grid">
              {FITNESS_ACHIEVEMENTS.map(ach => {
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
                      <span className={`ach-status-badge ${isUnlocked ? 'status-unlocked' : 'status-locked ps-lock-dim'}`}>
                        {isUnlocked ? (
                          <>
                            <FitnessIcon name="check" size={12} style={{ marginRight: 4, verticalAlign: '-1px' }} />
                            已解锁
                          </>
                        ) : (
                          <>
                            <FitnessIcon name="lock" size={12} style={{ marginRight: 4, verticalAlign: '-1px' }} />
                            未达成
                          </>
                        )}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </DesktopPageLayout>
  );
}
