import React, { useMemo, useState } from 'react';
import { ANATOMICAL_MUSCLES, EXERCISE_LIBRARY } from '../../fitness/fitness-data.js';
import { FitnessIcon } from './FitnessIcons.jsx';
import AnatomyModel from './AnatomyModel.jsx';
import { MuscleWikiMap } from './MuscleWikiMap.jsx';

/**
 * 交互式人体肌肉与深层解剖学渲染台
 * - 默认：MuscleWiki 风格双面扁平矢量解剖图（前面 + 背面，白线黑底，点击高亮联动）
 * - 可一键切换：Three.js 3D 解剖雕像模型
 * - 支持解剖分层过滤（全部 / 浅层肌肉 / 深层与盆底透视 / 骨骼结构）
 */
export function AnatomyViewer3D({ selectedMuscleId, onSelectMuscle, onAddExerciseToWorkout }) {
  const [renderMode, setRenderMode] = useState('svg'); // 'svg' | '3d'
  const [layerFilter, setLayerFilter] = useState('all');
  const [view, setView] = useState({ angle: 0, seq: 0 });
  const [zoom, setZoom] = useState(null);
  const [pickedMeshName, setPickedMeshName] = useState('');

  const activeMuscle = useMemo(() => {
    return ANATOMICAL_MUSCLES.find(m => m.id === selectedMuscleId) || null;
  }, [selectedMuscleId]);

  const selection = useMemo(() => {
    if (selectedMuscleId) return { id: selectedMuscleId, name: pickedMeshName };
    if (pickedMeshName) return { name: pickedMeshName };
    return null;
  }, [selectedMuscleId, pickedMeshName]);

  const muscleExercises = useMemo(() => {
    if (!activeMuscle || !activeMuscle.exercises) return [];
    return activeMuscle.exercises.map(exId => EXERCISE_LIBRARY.find(e => e.id === exId)).filter(Boolean);
  }, [activeMuscle]);

  const muscleStretches = useMemo(() => {
    if (!activeMuscle || !activeMuscle.stretches) return [];
    return activeMuscle.stretches.map(exId => EXERCISE_LIBRARY.find(e => e.id === exId)).filter(Boolean);
  }, [activeMuscle]);

  const handleModelPick = ({ name, id }) => {
    setPickedMeshName(name || '');
    if (id && ANATOMICAL_MUSCLES.some(m => m.id === id)) {
      onSelectMuscle?.(id);
    } else {
      onSelectMuscle?.('');
    }
  };

  const quickCoreMuscles = useMemo(() => (
    ANATOMICAL_MUSCLES.filter(m => m.layer === 'core' || m.layer === 'pelvic')
  ), []);

  return (
    <div className="fit-anatomy-stage">
      {/* 左侧：解剖图主视口 */}
      <div className="anatomy-viewport-card">
        <div className="anatomy-toolbar">
          <div className="view-mode-buttons">
            <button
              type="button"
              className={`btn btn-xs ${renderMode === 'svg' ? 'btn-warning' : 'btn-outline-light'}`}
              onClick={() => setRenderMode('svg')}
            >
              平面解剖图
            </button>
            <button
              type="button"
              className={`btn btn-xs ${renderMode === '3d' ? 'btn-warning' : 'btn-outline-light'}`}
              onClick={() => setRenderMode('3d')}
            >
              3D 模型
            </button>
            {renderMode === '3d' && (
              <>
                <button
                  type="button"
                  className={`btn btn-xs ${view.angle === 0 ? 'btn-warning' : 'btn-outline-light'}`}
                  onClick={() => setView(v => ({ angle: 0, seq: v.seq + 1 }))}
                >
                  前侧
                </button>
                <button
                  type="button"
                  className={`btn btn-xs ${view.angle === Math.PI ? 'btn-warning' : 'btn-outline-light'}`}
                  onClick={() => setView(v => ({ angle: Math.PI, seq: v.seq + 1 }))}
                >
                  后侧
                </button>
                <button
                  type="button"
                  className={`btn btn-xs ${view.angle === Math.PI / 2 ? 'btn-warning' : 'btn-outline-light'}`}
                  onClick={() => setView(v => ({ angle: Math.PI / 2, seq: v.seq + 1 }))}
                >
                  侧面
                </button>
              </>
            )}
          </div>

          <div className="layer-filter-buttons">
            <span className="layer-label">
              <FitnessIcon name="layers" size={14} style={{ marginRight: 4 }} />
              分层:
            </span>
            {[
              { id: 'all', label: '全部肌群' },
              { id: 'superficial', label: '浅层肌肉' },
              { id: 'deep', label: '深层核心与盆底' },
              ...(renderMode === '3d' ? [{ id: 'skeleton', label: '骨骼结构' }] : []),
              ...(renderMode === '3d' && selection ? [{ id: 'selected', label: '仅看选中' }] : []),
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                className={`layer-pill ${layerFilter === tab.id ? 'active' : ''}`}
                onClick={() => setLayerFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {renderMode === '3d' && (
            <div className="zoom-controls">
              <button
                type="button"
                className="btn btn-icon btn-sm"
                title="放大"
                onClick={() => setZoom({ factor: 1.25, seq: Date.now() })}
              >
                <FitnessIcon name="zoomIn" size={14} />
              </button>
              <button
                type="button"
                className="btn btn-icon btn-sm"
                title="缩小"
                onClick={() => setZoom({ factor: 0.8, seq: Date.now() })}
              >
                <FitnessIcon name="zoomOut" size={14} />
              </button>
              <button
                type="button"
                className="btn btn-icon btn-sm"
                title="复位视角"
                onClick={() => {
                  setLayerFilter('all');
                  setView(v => ({ angle: null, seq: v.seq + 1 }));
                }}
              >
                <FitnessIcon name="rotate" size={14} />
              </button>
            </div>
          )}
        </div>

        <div className="canvas-wrapper">
          {renderMode === 'svg' ? (
            <MuscleWikiMap
              selectedMuscleId={selectedMuscleId}
              layerFilter={layerFilter}
              onSelectMuscle={id => {
                setPickedMeshName('');
                onSelectMuscle?.(id);
              }}
            />
          ) : (
            <>
              <AnatomyModel
                layer={layerFilter}
                selected={selection}
                view={view}
                zoom={zoom}
                onPick={handleModelPick}
              />
              <div className="canvas-hint">
                <FitnessIcon name="rotate" size={13} style={{ marginRight: 4, verticalAlign: '-1px' }} />
                左键拖拽 360° 旋转 · 滚轮缩放 · 右键平移 · 点击任意肌肉/骨骼查看详细解剖档案
              </div>
            </>
          )}
        </div>
      </div>

      {/* 右侧肌肉详细档案卡 */}
      <aside className="anatomy-sidebar-card">
        {activeMuscle ? (
          <div className="muscle-dossier">
            <div className="dossier-header" style={{ borderLeft: `4px solid ${activeMuscle.color}` }}>
              <div className="dossier-tag-row">
                <span className="muscle-layer-tag">{activeMuscle.badge}</span>
                <span className="muscle-pattern-tag">{activeMuscle.movementPattern}</span>
              </div>
              <h3 className="muscle-name">{activeMuscle.name}</h3>
              <span className="muscle-latin">{activeMuscle.latin}</span>
              <span className="muscle-en">{pickedMeshName || activeMuscle.en}</span>
            </div>

            <div className="dossier-content-block">
              <h4 className="dossier-sec-title">
                <FitnessIcon name="anatomy" size={14} style={{ marginRight: 6 }} />
                骨骼解剖起止点 (Origin & Insertion)
              </h4>
              <p className="dossier-text"><strong>起点 (Origin):</strong> {activeMuscle.origin}</p>
              <p className="dossier-text"><strong>止点 (Insertion):</strong> {activeMuscle.insertion}</p>
            </div>

            <div className="dossier-content-block">
              <h4 className="dossier-sec-title">
                <FitnessIcon name="dumbbell" size={14} style={{ marginRight: 6 }} />
                生理功能与运动模式
              </h4>
              <p className="dossier-text">{activeMuscle.function}</p>
            </div>

            {activeMuscle.dysfunction && (
              <div className="dossier-content-block warning-block">
                <h4 className="dossier-sec-title warning-title">
                  <FitnessIcon name="zap" size={14} style={{ marginRight: 6 }} />
                  体态代偿与常见损伤风险
                </h4>
                <p className="dossier-text warning-text">{activeMuscle.dysfunction}</p>
              </div>
            )}

            <div className="dossier-content-block highlight-block">
              <h4 className="dossier-sec-title highlight-title">
                <FitnessIcon name="shield" size={14} style={{ marginRight: 6 }} />
                骨盆稳定与性能力结构意义
              </h4>
              <p className="dossier-text highlight-text">{activeMuscle.sexualRelevance}</p>
            </div>

            {muscleExercises.length > 0 && (
              <div className="dossier-content-block">
                <h4 className="dossier-sec-title">
                  <FitnessIcon name="dumbbell" size={14} style={{ marginRight: 6 }} />
                  对应强化训练动作
                </h4>
                <div className="exercise-chips">
                  {muscleExercises.map(ex => (
                    <div key={ex.id} className="ex-chip-item">
                      <span>{ex.name}</span>
                      <button
                        type="button"
                        className="btn-chip-add"
                        title="将动作加入当前训练套组"
                        onClick={() => onAddExerciseToWorkout?.(ex.id, activeMuscle.id)}
                      >
                        <FitnessIcon name="plus" size={12} />
                        加入训练
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {muscleStretches.length > 0 && (
              <div className="dossier-content-block stretch-block">
                <h4 className="dossier-sec-title">
                  <FitnessIcon name="stretch" size={14} style={{ marginRight: 6 }} />
                  针对性肌筋膜拉伸与放松
                </h4>
                <div className="exercise-chips">
                  {muscleStretches.map(st => (
                    <div key={st.id} className="ex-chip-item stretch-chip">
                      <span>{st.name}</span>
                      <button
                        type="button"
                        className="btn-chip-add btn-chip-stretch"
                        title="将拉伸动作加入跟练流"
                        onClick={() => onAddExerciseToWorkout?.(st.id, activeMuscle.id)}
                      >
                        <FitnessIcon name="plus" size={12} />
                        加入拉伸
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="empty-dossier-prompt">
            <FitnessIcon name="anatomy" size={44} color="rgba(255, 255, 255, 0.25)" />
            <h4>{pickedMeshName ? `已点选结构：${pickedMeshName}` : '点击左侧 3D 解剖模型中的任意肌肉或骨骼'}</h4>
            <p>
              {pickedMeshName
                ? '该部位为精细局部解剖结构，可切换「深层肌肉 / 骨骼结构」继续观察，或点击下方核心重点肌群查看完整训练与性功能档案：'
                : '支持 360° 自由拖拽、滚轮放大与浅/深层解剖透视。也可直接点选下方重点肌群快速定位：'}
            </p>
            <div className="anatomy-quick-picks">
              {quickCoreMuscles.map(m => (
                <button
                  key={m.id}
                  type="button"
                  className="anatomy-quick-pick"
                  onClick={() => { setPickedMeshName(''); onSelectMuscle?.(m.id); }}
                >
                  {m.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
