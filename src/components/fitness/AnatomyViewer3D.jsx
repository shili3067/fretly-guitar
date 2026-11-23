import React, { useRef, useEffect, useState, useMemo } from 'react';
import { ANATOMICAL_MUSCLES, EXERCISE_LIBRARY } from '../../fitness/fitness-data.js';
import { FitnessIcon } from './FitnessIcons.jsx';

/**
 * 3D 交互式人体肌肉与深层解剖学渲染台
 * - 支持 360° 3D 自由拖拽旋转（yaw / pitch）与滚轮缩放
 * - 前侧（Anterior）/ 后侧（Posterior）/ 侧向快速切换
 * - 解剖分层过滤（全部 / 浅层肌肉 / 深层核心四件套 / 盆底肌群与性功能）
 * - 肌肉点选高亮、生物力学起止点、体态代偿分析与性能力结构档案展示
 * - 支持一键将强化训练动作或针对性拉伸动作加入跟练流
 */

// 肌肉解剖三维拓扑形态定义（在人体单位空间 [-1, 1] 内的三维轮廓多边形顶点）
const MUSCLE_3D_MESHES = {
  transversus_abdominis: {
    // 腹横肌：环绕躯干深层的生物束腰
    vertices: [
      [-0.22, 0.18, 0.12], [0, 0.20, 0.16], [0.22, 0.18, 0.12],
      [0.24, -0.05, 0.11], [0, -0.08, 0.15], [-0.24, -0.05, 0.11]
    ],
    layer: 'core'
  },
  pelvic_floor: {
    // 盆底肌群：骨盆底部的深层吊床
    vertices: [
      [-0.14, -0.20, 0.08], [0, -0.19, 0.10], [0.14, -0.20, 0.08],
      [0.10, -0.26, -0.02], [0, -0.27, -0.04], [-0.10, -0.26, -0.02]
    ],
    layer: 'pelvic'
  },
  diaphragm: {
    // 膈肌：圆顶状气压活塞
    vertices: [
      [-0.24, 0.32, 0.04], [0, 0.35, 0.10], [0.24, 0.32, 0.04],
      [0.20, 0.26, -0.06], [0, 0.28, -0.08], [-0.20, 0.26, -0.06]
    ],
    layer: 'core'
  },
  multifidus: {
    // 多裂肌：脊柱后侧节段深层肌群
    vertices: [
      [-0.05, 0.24, -0.15], [0.05, 0.24, -0.15],
      [0.06, -0.06, -0.15], [-0.06, -0.06, -0.15]
    ],
    layer: 'core'
  },
  pectoralis_major: {
    // 胸大肌
    subparts: [
      [[-0.26, 0.40, 0.14], [-0.02, 0.40, 0.16], [-0.02, 0.24, 0.17], [-0.22, 0.26, 0.14]],
      [[0.02, 0.40, 0.16], [0.26, 0.40, 0.14], [0.22, 0.26, 0.14], [0.02, 0.24, 0.17]]
    ],
    layer: 'superficial'
  },
  pectoralis_minor: {
    // 胸小肌（深层）
    subparts: [
      [[-0.22, 0.36, 0.13], [-0.12, 0.36, 0.14], [-0.14, 0.26, 0.13], [-0.22, 0.28, 0.12]],
      [[0.12, 0.36, 0.14], [0.22, 0.36, 0.13], [0.22, 0.28, 0.12], [0.14, 0.26, 0.13]]
    ],
    layer: 'core'
  },
  serratus_anterior: {
    // 前锯肌（拳击手肌）
    subparts: [
      [[-0.28, 0.26, 0.10], [-0.20, 0.26, 0.12], [-0.22, 0.12, 0.12], [-0.30, 0.14, 0.08]],
      [[0.20, 0.26, 0.12], [0.28, 0.26, 0.10], [0.30, 0.14, 0.08], [0.22, 0.12, 0.12]]
    ],
    layer: 'superficial'
  },
  latissimus_dorsi: {
    // 背阔肌
    subparts: [
      [[-0.28, 0.36, -0.10], [-0.06, 0.30, -0.14], [-0.06, 0.02, -0.14], [-0.22, 0.15, -0.08]],
      [[0.06, 0.30, -0.14], [0.28, 0.36, -0.10], [0.22, 0.15, -0.08], [0.06, 0.02, -0.14]]
    ],
    layer: 'superficial'
  },
  trapezius: {
    // 斜方肌
    subparts: [
      [[-0.18, 0.52, -0.08], [0, 0.54, -0.10], [0.18, 0.52, -0.08], [0.14, 0.32, -0.14], [0, 0.20, -0.15], [-0.14, 0.32, -0.14]]
    ],
    layer: 'superficial'
  },
  erector_spinae: {
    // 竖脊肌
    subparts: [
      [[-0.10, 0.32, -0.14], [-0.03, 0.32, -0.14], [-0.03, -0.12, -0.14], [-0.10, -0.12, -0.14]],
      [[0.03, 0.32, -0.14], [0.10, 0.32, -0.14], [0.10, -0.12, -0.14], [0.03, -0.12, -0.14]]
    ],
    layer: 'superficial'
  },
  deltoids: {
    // 三角肌
    subparts: [
      [[-0.42, 0.44, 0.02], [-0.30, 0.47, 0.02], [-0.28, 0.32, 0.08], [-0.38, 0.28, 0.02]],
      [[0.30, 0.47, 0.02], [0.42, 0.44, 0.02], [0.38, 0.28, 0.02], [0.28, 0.32, 0.08]]
    ],
    layer: 'superficial'
  },
  triceps_brachii: {
    // 肱三头肌
    subparts: [
      [[-0.45, 0.32, -0.06], [-0.36, 0.32, -0.04], [-0.34, 0.12, -0.06], [-0.42, 0.12, -0.08]],
      [[0.36, 0.32, -0.04], [0.45, 0.32, -0.06], [0.42, 0.12, -0.08], [0.34, 0.12, -0.06]]
    ],
    layer: 'superficial'
  },
  biceps_brachii: {
    // 肱二头肌
    subparts: [
      [[-0.44, 0.32, 0.06], [-0.35, 0.32, 0.08], [-0.34, 0.12, 0.06], [-0.42, 0.12, 0.04]],
      [[0.35, 0.32, 0.08], [0.44, 0.32, 0.06], [0.42, 0.12, 0.04], [0.34, 0.12, 0.06]]
    ],
    layer: 'superficial'
  },
  rectus_abdominis: {
    // 腹直肌
    subparts: [
      [[-0.09, 0.23, 0.17], [-0.01, 0.23, 0.17], [-0.01, 0.14, 0.17], [-0.09, 0.14, 0.17]],
      [[0.01, 0.23, 0.17], [0.09, 0.23, 0.17], [0.09, 0.14, 0.17], [0.01, 0.14, 0.17]],
      [[-0.10, 0.12, 0.17], [-0.01, 0.12, 0.17], [-0.01, 0.03, 0.16], [-0.10, 0.03, 0.16]],
      [[0.01, 0.12, 0.17], [0.10, 0.12, 0.17], [0.10, 0.03, 0.16], [0.01, 0.03, 0.16]],
      [[-0.10, 0.01, 0.16], [-0.01, 0.01, 0.16], [-0.01, -0.10, 0.15], [-0.10, -0.10, 0.15]],
      [[0.01, 0.01, 0.16], [0.10, 0.01, 0.16], [0.10, -0.10, 0.15], [0.01, -0.10, 0.15]]
    ],
    layer: 'superficial'
  },
  obliques: {
    // 腹内外斜肌
    subparts: [
      [[-0.24, 0.22, 0.10], [-0.12, 0.22, 0.14], [-0.13, -0.06, 0.13], [-0.25, -0.04, 0.06]],
      [[0.12, 0.22, 0.14], [0.24, 0.22, 0.10], [0.25, -0.04, 0.06], [0.13, -0.06, 0.13]]
    ],
    layer: 'superficial'
  },
  gluteus_maximus: {
    // 臀大肌
    subparts: [
      [[-0.26, -0.10, -0.12], [-0.02, -0.08, -0.14], [-0.02, -0.28, -0.15], [-0.24, -0.26, -0.10]],
      [[0.02, -0.08, -0.14], [0.26, -0.10, -0.12], [0.24, -0.26, -0.10], [0.02, -0.28, -0.15]]
    ],
    layer: 'superficial'
  },
  gluteus_medius: {
    // 臀中肌
    subparts: [
      [[-0.30, -0.04, -0.06], [-0.18, -0.04, -0.11], [-0.24, -0.14, -0.11], [-0.31, -0.12, -0.04]],
      [[0.18, -0.04, -0.11], [0.30, -0.04, -0.06], [0.31, -0.12, -0.04], [0.24, -0.14, -0.11]]
    ],
    layer: 'superficial'
  },
  iliopsoas: {
    // 髂腰肌（深层屈髋）
    subparts: [
      [[-0.14, 0.02, 0.06], [-0.06, 0.02, 0.08], [-0.08, -0.18, 0.06], [-0.15, -0.16, 0.04]],
      [[0.06, 0.02, 0.08], [0.14, 0.02, 0.06], [0.15, -0.16, 0.04], [0.08, -0.18, 0.06]]
    ],
    layer: 'core'
  },
  adductors: {
    // 髋内收肌群
    subparts: [
      [[-0.10, -0.28, 0.08], [-0.02, -0.28, 0.10], [-0.04, -0.56, 0.08], [-0.11, -0.56, 0.06]],
      [[0.02, -0.28, 0.10], [0.10, -0.28, 0.08], [0.11, -0.56, 0.06], [0.04, -0.56, 0.08]]
    ],
    layer: 'superficial'
  },
  piriformis: {
    // 梨状肌（深层髋外旋与坐骨神经伴行）
    subparts: [
      [[-0.20, -0.16, -0.13], [-0.04, -0.16, -0.14], [-0.04, -0.21, -0.14], [-0.22, -0.20, -0.12]],
      [[0.04, -0.16, -0.14], [0.20, -0.16, -0.13], [0.22, -0.20, -0.12], [0.04, -0.21, -0.14]]
    ],
    layer: 'deep'
  },
  quadriceps: {
    // 股四头肌
    subparts: [
      [[-0.26, -0.28, 0.12], [-0.08, -0.28, 0.14], [-0.09, -0.66, 0.12], [-0.22, -0.66, 0.08]],
      [[0.08, -0.28, 0.14], [0.26, -0.28, 0.12], [0.22, -0.66, 0.08], [0.09, -0.66, 0.12]]
    ],
    layer: 'superficial'
  },
  hamstrings: {
    // 腘绳肌
    subparts: [
      [[-0.25, -0.28, -0.11], [-0.06, -0.28, -0.14], [-0.08, -0.66, -0.12], [-0.22, -0.66, -0.08]],
      [[0.06, -0.28, -0.14], [0.25, -0.28, -0.11], [0.22, -0.66, -0.08], [0.08, -0.66, -0.12]]
    ],
    layer: 'superficial'
  },
  calves: {
    // 小腿三头肌
    subparts: [
      [[-0.22, -0.72, -0.08], [-0.08, -0.72, -0.10], [-0.10, -0.96, -0.06], [-0.18, -0.96, -0.04]],
      [[0.08, -0.72, -0.10], [0.22, -0.72, -0.08], [0.18, -0.96, -0.04], [0.10, -0.96, -0.06]]
    ],
    layer: 'superficial'
  }
};

export function AnatomyViewer3D({ selectedMuscleId, onSelectMuscle, onAddExerciseToWorkout }) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  const [rotation, setRotation] = useState({ yaw: 0, pitch: 0 });
  const [zoom, setZoom] = useState(1.0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [layerFilter, setLayerFilter] = useState('all');
  const [hoveredMuscleId, setHoveredMuscleId] = useState(null);

  const activeMuscle = useMemo(() => {
    return ANATOMICAL_MUSCLES.find(m => m.id === selectedMuscleId) || null;
  }, [selectedMuscleId]);

  // 映射动作 ID 到动作实体对象
  const muscleExercises = useMemo(() => {
    if (!activeMuscle || !activeMuscle.exercises) return [];
    return activeMuscle.exercises.map(exId => EXERCISE_LIBRARY.find(e => e.id === exId)).filter(Boolean);
  }, [activeMuscle]);

  const muscleStretches = useMemo(() => {
    if (!activeMuscle || !activeMuscle.stretches) return [];
    return activeMuscle.stretches.map(exId => EXERCISE_LIBRARY.find(e => e.id === exId)).filter(Boolean);
  }, [activeMuscle]);

  const projectPoint = (x, y, z, width, height, yawDeg, pitchDeg, zoomScale) => {
    const yaw = (yawDeg * Math.PI) / 180;
    const pitch = (pitchDeg * Math.PI) / 180;

    const x1 = x * Math.cos(yaw) + z * Math.sin(yaw);
    const z1 = -x * Math.sin(yaw) + z * Math.cos(yaw);

    const y2 = y * Math.cos(pitch) - z1 * Math.sin(pitch);
    const z2 = y * Math.sin(pitch) + z1 * Math.cos(pitch);

    const fov = 800;
    const distance = 2.4 / zoomScale;
    const perspective = fov / (fov + (z2 + distance) * 260);

    const screenX = width / 2 + x1 * 260 * perspective;
    const screenY = height / 2 - y2 * 260 * perspective;

    return { x: screenX, y: screenY, z: z2, perspective };
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    // 辅助背景光网
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.lineWidth = 1;
    for (let i = -4; i <= 4; i++) {
      const p1 = projectPoint(i * 0.15, -1.2, -0.2, width, height, rotation.yaw, rotation.pitch, zoom);
      const p2 = projectPoint(i * 0.15, 0.8, -0.2, width, height, rotation.yaw, rotation.pitch, zoom);
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }
    ctx.restore();

    // 人体骨架线框
    const headP = projectPoint(0, 0.65, 0, width, height, rotation.yaw, rotation.pitch, zoom);
    const neckP = projectPoint(0, 0.50, 0, width, height, rotation.yaw, rotation.pitch, zoom);
    const spineP = projectPoint(0, 0, 0, width, height, rotation.yaw, rotation.pitch, zoom);
    const pelvisP = projectPoint(0, -0.22, 0, width, height, rotation.yaw, rotation.pitch, zoom);

    ctx.save();
    ctx.beginPath();
    ctx.arc(headP.x, headP.y, 24 * headP.perspective, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.lineWidth = 1.5;
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(neckP.x, neckP.y);
    ctx.lineTo(spineP.x, spineP.y);
    ctx.lineTo(pelvisP.x, pelvisP.y);
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.25)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 肌肉多边形深度渲染 (Z-Sorting)
    const polygonsToRender = [];

    ANATOMICAL_MUSCLES.forEach(muscle => {
      if (layerFilter !== 'all') {
        if (layerFilter === 'superficial' && muscle.layer !== 'superficial') return;
        if (layerFilter === 'core' && muscle.layer !== 'core') return;
        if (layerFilter === 'pelvic' && muscle.layer !== 'pelvic') return;
      }

      const meshData = MUSCLE_3D_MESHES[muscle.id];
      if (!meshData) return;

      const subpartList = meshData.subparts || [meshData.vertices];

      subpartList.forEach(verts => {
        if (!verts || verts.length < 3) return;

        let sumZ = 0;
        const projectedVerts = verts.map(([vx, vy, vz]) => {
          const pt = projectPoint(vx, vy, vz, width, height, rotation.yaw, rotation.pitch, zoom);
          sumZ += pt.z;
          return pt;
        });

        const avgZ = sumZ / verts.length;

        polygonsToRender.push({
          muscle,
          projectedVerts,
          avgZ,
          isSelected: muscle.id === selectedMuscleId,
          isHovered: muscle.id === hoveredMuscleId
        });
      });
    });

    polygonsToRender.sort((a, b) => b.avgZ - a.avgZ);

    polygonsToRender.forEach(({ muscle, projectedVerts, isSelected, isHovered }) => {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(projectedVerts[0].x, projectedVerts[0].y);
      for (let i = 1; i < projectedVerts.length; i++) {
        ctx.lineTo(projectedVerts[i].x, projectedVerts[i].y);
      }
      ctx.closePath();

      let baseColor = muscle.color;
      let alpha = 0.35;
      let strokeAlpha = 0.6;
      let lineWidth = 1.2;

      if (isSelected) {
        alpha = 0.85;
        strokeAlpha = 1.0;
        lineWidth = 2.8;
        ctx.shadowColor = baseColor;
        ctx.shadowBlur = 18;
      } else if (isHovered) {
        alpha = 0.60;
        strokeAlpha = 0.9;
        lineWidth = 2.0;
        ctx.shadowColor = baseColor;
        ctx.shadowBlur = 10;
      }

      ctx.fillStyle = hexToRgba(baseColor, alpha);
      ctx.fill();

      ctx.strokeStyle = hexToRgba(baseColor, strokeAlpha);
      ctx.lineWidth = lineWidth;
      ctx.stroke();

      ctx.restore();
    });

    // 选中肌肉高光锚钉
    if (activeMuscle && activeMuscle.position) {
      const anchorP = projectPoint(
        activeMuscle.position.x,
        activeMuscle.position.y,
        activeMuscle.position.z,
        width,
        height,
        rotation.yaw,
        rotation.pitch,
        zoom
      );

      ctx.save();
      ctx.beginPath();
      ctx.arc(anchorP.x, anchorP.y, 8 * anchorP.perspective, 0, Math.PI * 2);
      ctx.fillStyle = activeMuscle.color;
      ctx.shadowColor = activeMuscle.color;
      ctx.shadowBlur = 15;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(anchorP.x, anchorP.y, 16 * anchorP.perspective, 0, Math.PI * 2);
      ctx.strokeStyle = activeMuscle.color;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.font = '12px system-ui, -apple-system, sans-serif';
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(activeMuscle.name, anchorP.x + 20, anchorP.y + 4);
      ctx.restore();
    }
  }, [rotation, zoom, layerFilter, selectedMuscleId, hoveredMuscleId, activeMuscle]);

  const handleMouseDown = e => {
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = e => {
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    if (isDragging) {
      const deltaX = e.clientX - dragStart.x;
      const deltaY = e.clientY - dragStart.y;
      setRotation(prev => ({
        yaw: (prev.yaw + deltaX * 0.7) % 360,
        pitch: Math.max(-60, Math.min(60, prev.pitch + deltaY * 0.5))
      }));
      setDragStart({ x: e.clientX, y: e.clientY });
    } else {
      let foundId = null;
      for (const m of ANATOMICAL_MUSCLES) {
        const meshData = MUSCLE_3D_MESHES[m.id];
        if (!meshData) continue;
        const subparts = meshData.subparts || [meshData.vertices];

        for (const verts of subparts) {
          const projected = verts.map(([vx, vy, vz]) =>
            projectPoint(vx, vy, vz, canvasRef.current.width, canvasRef.current.height, rotation.yaw, rotation.pitch, zoom)
          );
          if (pointInPolygon({ x: mouseX, y: mouseY }, projected)) {
            foundId = m.id;
            break;
          }
        }
        if (foundId) break;
      }
      setHoveredMuscleId(foundId);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleClick = () => {
    if (hoveredMuscleId) {
      onSelectMuscle(hoveredMuscleId);
    }
  };

  const handleWheel = e => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    setZoom(prev => Math.max(0.6, Math.min(2.0, prev + delta)));
  };

  return (
    <div className="fit-anatomy-stage" ref={containerRef}>
      {/* 3D 视口主区域 */}
      <div className="anatomy-viewport-card">
        {/* 顶部三维工具栏 */}
        <div className="anatomy-toolbar">
          <div className="view-mode-buttons">
            <button
              type="button"
              className={`btn btn-xs ${rotation.yaw === 0 ? 'btn-warning' : 'btn-outline-light'}`}
              onClick={() => setRotation({ yaw: 0, pitch: 0 })}
            >
              前侧 Anterior
            </button>
            <button
              type="button"
              className={`btn btn-xs ${rotation.yaw === 180 ? 'btn-warning' : 'btn-outline-light'}`}
              onClick={() => setRotation({ yaw: 180, pitch: 0 })}
            >
              后侧 Posterior
            </button>
            <button
              type="button"
              className={`btn btn-xs ${Math.abs(rotation.yaw) === 90 ? 'btn-warning' : 'btn-outline-light'}`}
              onClick={() => setRotation({ yaw: 90, pitch: 0 })}
            >
              侧面 Lateral
            </button>
          </div>

          <div className="layer-filter-buttons">
            <span className="layer-label">
              <FitnessIcon name="layers" size={14} style={{ marginRight: 4 }} />
              解剖分层:
            </span>
            {[
              { id: 'all', label: '全部肌群' },
              { id: 'core', label: '深层核心四件套' },
              { id: 'pelvic', label: '盆底与性功能轴' },
              { id: 'superficial', label: '浅层骨骼肌' }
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

          <div className="zoom-controls">
            <button
              type="button"
              className="btn btn-icon btn-sm"
              title="放大"
              onClick={() => setZoom(z => Math.min(2.0, z + 0.15))}
            >
              <FitnessIcon name="zoomIn" size={14} />
            </button>
            <button
              type="button"
              className="btn btn-icon btn-sm"
              title="缩小"
              onClick={() => setZoom(z => Math.max(0.6, z - 0.15))}
            >
              <FitnessIcon name="zoomOut" size={14} />
            </button>
            <button
              type="button"
              className="btn btn-icon btn-sm"
              title="复位视角"
              onClick={() => { setRotation({ yaw: 0, pitch: 0 }); setZoom(1.0); }}
            >
              <FitnessIcon name="rotate" size={14} />
            </button>
          </div>
        </div>

        {/* 交互式 3D Canvas */}
        <div className="canvas-wrapper">
          <canvas
            ref={canvasRef}
            width={720}
            height={600}
            className={`anatomy-canvas ${isDragging ? 'grabbing' : 'grab'}`}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onClick={handleClick}
            onWheel={handleWheel}
          />
          <div className="canvas-hint">
            <FitnessIcon name="rotate" size={13} style={{ marginRight: 4, verticalAlign: '-1px' }} />
            按住左键自由 360° 旋转 · 滚轮缩放 · 点击任意肌肉查看详细生物力学档案与性能力机制
          </div>
        </div>
      </div>

      {/* 右侧肌肉详细档案卡（起止点、功能、体态代偿、性能力机制与强化/拉伸动作） */}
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
              <span className="muscle-en">{activeMuscle.en}</span>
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

            {/* 强化动作推荐 */}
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

            {/* 针对性拉伸推荐 */}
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
            <FitnessIcon name="anatomy" size={48} color="rgba(255, 255, 255, 0.2)" />
            <h4>点击 3D 模型中的任意肌肉</h4>
            <p>即可深入探究其肌腱起止点、神经运动模式、常见代偿及对骨盆底微循环的决定性机制。</p>
          </div>
        )}
      </aside>
    </div>
  );
}

function pointInPolygon(point, vs) {
  const x = point.x, y = point.y;
  let inside = false;
  for (let i = 0, j = vs.length - 1; i < vs.length; j = i++) {
    const xi = vs[i].x, yi = vs[i].y;
    const xj = vs[j].x, yj = vs[j].y;
    const intersect = ((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

function hexToRgba(hex, alpha) {
  let c = hex.replace('#', '');
  if (c.length === 3) c = c.split('').map(x => x + x).join('');
  const num = parseInt(c, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
