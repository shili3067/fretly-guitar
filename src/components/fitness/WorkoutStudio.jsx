import React, { useState } from 'react';
import { PRESET_ROUTINES, EXERCISE_LIBRARY, ANATOMICAL_MUSCLES } from '../../fitness/fitness-data.js';
import { FitnessIcon } from './FitnessIcons.jsx';
import { WorkoutPlayer } from './WorkoutPlayer.jsx';

/**
 * 训练工坊与自定义套组架构台
 * - 支持经典三分化 (Push / Pull / Legs & Pelvic)、深层核心、自重囚徒、动态热身与深度拉伸
 * - 自定义动作组合器（自由添加动作、每次秒数配置、组间休息、总时长自动计算）
 * - 启动全屏高燃交互跟练计时器
 */
export function WorkoutStudio({ customRoutines = [], onSaveCustomRoutines, onLogTime, onGainExp }) {
  // 合并预设方案与用户自定义方案
  const allRoutines = [...PRESET_ROUTINES, ...customRoutines];

  // 方案分类过滤
  const [routineCategoryFilter, setRoutineCategoryFilter] = useState('all'); // all | ppl | core | convict | mobility | custom

  const filteredRoutines = allRoutines.filter(r => {
    if (routineCategoryFilter === 'all') return true;
    if (routineCategoryFilter === 'ppl') return r.category === 'ppl';
    if (routineCategoryFilter === 'core') return r.category === 'core';
    if (routineCategoryFilter === 'convict') return r.category === 'convict';
    if (routineCategoryFilter === 'mobility') return r.category === 'mobility';
    if (routineCategoryFilter === 'custom') return r.id.startsWith('custom_');
    return true;
  });

  const [selectedRoutineId, setSelectedRoutineId] = useState(PRESET_ROUTINES[0].id);
  const [activeRoutine, setActiveRoutine] = useState(PRESET_ROUTINES[0]);

  // 编辑态训练动作列表
  const [exerciseItems, setExerciseItems] = useState(activeRoutine.exercises);
  const [isPlayerActive, setIsPlayerActive] = useState(false);
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [newRoutineName, setNewRoutineName] = useState('');
  const [newRoutineDesc, setNewRoutineDesc] = useState('');

  // 动作库分类过滤器
  const [libCategoryFilter, setLibCategoryFilter] = useState('all'); // all | push | pull | legs | core | pelvic | stretch | warmup

  const filteredExerciseLib = EXERCISE_LIBRARY.filter(ex => {
    if (libCategoryFilter === 'all') return true;
    return ex.category === libCategoryFilter;
  });

  // 切换方案
  const handleSelectRoutine = r => {
    setSelectedRoutineId(r.id);
    setActiveRoutine(r);
    setExerciseItems(r.exercises);
  };

  // 添加动作到当前套组
  const handleAddExercise = exId => {
    const exMeta = EXERCISE_LIBRARY.find(e => e.id === exId);
    if (!exMeta) return;

    setExerciseItems(prev => [
      ...prev,
      { exerciseId: exId, sec: exMeta.defaultSec, rest: exMeta.restSec }
    ]);
  };

  // 移除动作
  const handleRemoveExercise = index => {
    setExerciseItems(prev => prev.filter((_, i) => i !== index));
  };

  // 修改动作秒数
  const handleChangeSec = (index, delta) => {
    setExerciseItems(prev =>
      prev.map((item, i) => {
        if (i !== index) return item;
        const nextSec = Math.max(10, Math.min(300, (item.sec || 30) + delta));
        return { ...item, sec: nextSec };
      })
    );
  };

  // 修改休息秒数
  const handleChangeRest = (index, delta) => {
    setExerciseItems(prev =>
      prev.map((item, i) => {
        if (i !== index) return item;
        const nextRest = Math.max(0, Math.min(180, (item.rest || 15) + delta));
        return { ...item, rest: nextRest };
      })
    );
  };

  // 动态统计当前组合指标
  const totalWorkSec = exerciseItems.reduce((acc, it) => acc + (it.sec || 30), 0);
  const totalRestSec = exerciseItems.slice(0, -1).reduce((acc, it) => acc + (it.rest || 0), 0);
  const totalSec = totalWorkSec + totalRestSec;
  const totalMinutes = Math.floor(totalSec / 60);
  const remainderSec = totalSec % 60;

  // 保存为新专属训练方案
  const handleSaveCustomRoutine = () => {
    if (!newRoutineName.trim()) return;
    const newRoutine = {
      id: `custom_${Date.now()}`,
      name: newRoutineName.trim(),
      en: 'Custom Training Flow',
      badge: '私人高定套组',
      category: 'custom',
      durationTotalSec: totalSec,
      desc: newRoutineDesc.trim() || '健身工坊自定义力量、深层核心与拉伸训练组合。',
      exercises: [...exerciseItems]
    };

    const nextCustom = [newRoutine, ...customRoutines];
    onSaveCustomRoutines?.(nextCustom);
    setSaveModalOpen(false);
    setSelectedRoutineId(newRoutine.id);
    setActiveRoutine(newRoutine);
    onGainExp?.(40, `创建训练方案「${newRoutine.name}」`);
  };

  const handleWorkoutFinish = (minutes, routineName) => {
    setIsPlayerActive(false);
    onLogTime?.(minutes, `完成训练「${routineName}」`);
    onGainExp?.(60, `完成训练跟练`);
  };

  return (
    <div className="fit-workout-stage">
      {/* 顶部方案分类过滤与方案选择胶囊列 */}
      <div className="workout-routines-header">
        <div className="routine-category-tabs">
          <span className="selector-title">
            <FitnessIcon name="dumbbell" size={15} style={{ marginRight: 6 }} />
            训练方案库:
          </span>
          {[
            { id: 'all', label: '全部方案' },
            { id: 'ppl', label: '经典三分化 (PPL)' },
            { id: 'core', label: '深层核心与盆底' },
            { id: 'convict', label: '自重囚徒六艺' },
            { id: 'mobility', label: '热身与深度拉伸' },
            { id: 'custom', label: '我的私人方案' }
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              className={`cat-pill-btn ${routineCategoryFilter === tab.id ? 'active' : ''}`}
              onClick={() => setRoutineCategoryFilter(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="routines-pills">
          {filteredRoutines.map(r => (
            <button
              key={r.id}
              type="button"
              className={`routine-pill-btn ${selectedRoutineId === r.id ? 'active' : ''}`}
              onClick={() => handleSelectRoutine(r)}
            >
              <span className="pill-name">{r.name}</span>
              <span className="pill-duration">{Math.ceil((r.durationTotalSec || 300) / 60)} 分钟</span>
            </button>
          ))}
        </div>
      </div>

      {/* 主工作区：左侧动作流水线清单，右侧可选动作添加面板 */}
      <div className="workout-workspace-grid">
        {/* 左侧：当前方案配置清单与总时长控制台 */}
        <section className="current-routine-panel">
          <div className="panel-header-card">
            <div className="routine-main-meta">
              <span className="routine-badge-tag">{activeRoutine.badge || '核心训练'}</span>
              <h2 className="routine-title">{activeRoutine.name}</h2>
              <p className="routine-desc">{activeRoutine.desc}</p>
            </div>

            {/* 核心指标统计条 */}
            <div className="routine-metrics-bar">
              <div className="metric-box">
                <span className="m-val">{exerciseItems.length}</span>
                <span className="m-lbl">动作总数</span>
              </div>
              <div className="metric-box">
                <span className="m-val">{totalWorkSec}s</span>
                <span className="m-lbl">动作净时长</span>
              </div>
              <div className="metric-box">
                <span className="m-val">{totalRestSec}s</span>
                <span className="m-lbl">组间休息</span>
              </div>
              <div className="metric-box highlight-metric">
                <span className="m-val">{totalMinutes}分 {remainderSec}秒</span>
                <span className="m-lbl">预计总时长</span>
              </div>
            </div>

            {/* 操作主按钮行 */}
            <div className="routine-main-actions">
              <button
                type="button"
                className="btn btn-warning btn-lg btn-start-workout"
                disabled={exerciseItems.length === 0}
                onClick={() => setIsPlayerActive(true)}
              >
                <FitnessIcon name="play" size={16} style={{ marginRight: 8, verticalAlign: '-2px' }} />
                开始交互跟练与倒计时
              </button>

              <button
                type="button"
                className="btn btn-outline-light btn-save-custom"
                onClick={() => {
                  setNewRoutineName(`${activeRoutine.name} (定制版)`);
                  setSaveModalOpen(true);
                }}
              >
                <FitnessIcon name="save" size={15} style={{ marginRight: 6 }} />
                保存为此方案副本
              </button>
            </div>
          </div>

          {/* 动作序列编排列表 */}
          <div className="exercises-sequence-list">
            <h3 className="sequence-title">
              <FitnessIcon name="link" size={15} style={{ marginRight: 6 }} />
              动作流水线与每次秒数配置
            </h3>

            {exerciseItems.map((item, idx) => {
              const ex = EXERCISE_LIBRARY.find(e => e.id === item.exerciseId);
              const muscle = ANATOMICAL_MUSCLES.find(m => m.id === ex?.targetMuscleId);
              const isStretch = ex?.category === 'stretch';

              return (
                <div key={idx} className={`seq-item-card ${isStretch ? 'seq-stretch-card' : ''}`}>
                  <div className="seq-item-left">
                    <span className="seq-num">#{idx + 1}</span>
                    <div className="seq-info">
                      <strong className="seq-name">{ex?.name || '训练动作'}</strong>
                      <div className="seq-tags">
                        <span className="seq-target-muscle">{muscle?.name || '深层核心'}</span>
                        <span className="seq-pattern">{ex?.pattern || '动作模式'}</span>
                        {isStretch && <span className="seq-stretch-tag">拉伸延展</span>}
                      </div>
                    </div>
                  </div>

                  <div className="seq-item-controls">
                    {/* 训练秒数加减器 */}
                    <div className="sec-stepper">
                      <span className="stepper-label">{isStretch ? '拉伸时长:' : '动作秒数:'}</span>
                      <button
                        type="button"
                        className="btn-step"
                        onClick={() => handleChangeSec(idx, -5)}
                        title="减少 5 秒"
                      >
                        -
                      </button>
                      <span className="stepper-val">{item.sec}s</span>
                      <button
                        type="button"
                        className="btn-step"
                        onClick={() => handleChangeSec(idx, 5)}
                        title="增加 5 秒"
                      >
                        +
                      </button>
                    </div>

                    {/* 休息秒数加减器 */}
                    <div className="sec-stepper">
                      <span className="stepper-label">组间休息:</span>
                      <button
                        type="button"
                        className="btn-step"
                        onClick={() => handleChangeRest(idx, -5)}
                        title="减少 5 秒"
                      >
                        -
                      </button>
                      <span className="stepper-val">{item.rest}s</span>
                      <button
                        type="button"
                        className="btn-step"
                        onClick={() => handleChangeRest(idx, 5)}
                        title="增加 5 秒"
                      >
                        +
                      </button>
                    </div>

                    {/* 删除动作 */}
                    <button
                      type="button"
                      className="btn-delete-seq"
                      onClick={() => handleRemoveExercise(idx)}
                      title="移除此动作"
                    >
                      <FitnessIcon name="trash" size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 右侧：可选动作库（分类筛选与一键加入） */}
        <aside className="exercise-library-sidebar">
          <div className="sidebar-header">
            <h3>动作库 (可选添加)</h3>
            <span className="lib-count">{filteredExerciseLib.length} 个动作</span>
          </div>

          {/* 动作库二级小标签 */}
          <div className="lib-filter-bar">
            {[
              { id: 'all', label: '全部' },
              { id: 'push', label: '推' },
              { id: 'pull', label: '拉' },
              { id: 'legs', label: '腿臀' },
              { id: 'core', label: '核心' },
              { id: 'pelvic', label: '盆底' },
              { id: 'stretch', label: '拉伸' }
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                className={`lib-filter-pill ${libCategoryFilter === tab.id ? 'active' : ''}`}
                onClick={() => setLibCategoryFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="library-exercises-list">
            {filteredExerciseLib.map(ex => {
              const muscle = ANATOMICAL_MUSCLES.find(m => m.id === ex.targetMuscleId);
              return (
                <div key={ex.id} className="lib-ex-card">
                  <div className="lib-ex-info">
                    <span className="lib-ex-category">
                      {ex.category === 'stretch' ? '肌筋膜拉伸' : (ex.category === 'pelvic' ? '盆底泵血' : (ex.category === 'core' ? '深层核心' : '动作模式'))}
                    </span>
                    <h4 className="lib-ex-name">{ex.name}</h4>
                    <span className="lib-ex-target">主刺激：{muscle?.name}</span>
                    <p className="lib-ex-cues">{ex.cues}</p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-warning btn-add-to-seq"
                    onClick={() => handleAddExercise(ex.id)}
                  >
                    <FitnessIcon name="plus" size={13} style={{ marginRight: 4 }} />
                    加入套组
                  </button>
                </div>
              );
            })}
          </div>
        </aside>
      </div>

      {/* 保存为新方案 Modal */}
      {saveModalOpen && (
        <div className="fit-modal-backdrop">
          <div className="fit-modal-box">
            <h3>
              <FitnessIcon name="save" size={18} style={{ marginRight: 8, verticalAlign: '-2px' }} />
              保存为我的定制训练套组
            </h3>
            <p className="modal-sub">包含当前组合的 {exerciseItems.length} 个动作，预计总时长 {totalMinutes}分 {remainderSec}秒。</p>

            <div className="form-group mb-3">
              <label>方案名称</label>
              <input
                type="text"
                className="form-control"
                value={newRoutineName}
                onChange={e => setNewRoutineName(e.target.value)}
                placeholder="例如：晨间深层盆底与核心极速流"
              />
            </div>

            <div className="form-group mb-4">
              <label>方案目标或训练手记</label>
              <textarea
                className="form-control"
                rows={3}
                value={newRoutineDesc}
                onChange={e => setNewRoutineDesc(e.target.value)}
                placeholder="记录这套方案的受众、力学针对部位或身体反馈..."
              />
            </div>

            <div className="modal-btn-row">
              <button type="button" className="btn btn-outline-light" onClick={() => setSaveModalOpen(false)}>
                取消
              </button>
              <button type="button" className="btn btn-warning" onClick={handleSaveCustomRoutine}>
                确认保存并归档
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 交互跟练播放器 */}
      {isPlayerActive && (
        <WorkoutPlayer
          routine={{
            ...activeRoutine,
            exercises: exerciseItems
          }}
          onFinish={handleWorkoutFinish}
          onClose={() => setIsPlayerActive(false)}
        />
      )}
    </div>
  );
}
