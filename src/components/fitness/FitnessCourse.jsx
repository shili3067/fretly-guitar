import React from 'react';
import { FitnessCurriculum } from './FitnessCurriculum.jsx';
import './fitness-course.css';

/**
 * 健身与人体解剖学：统一系统课程入口
 * 单一清晰主线：模块 0（地图与基线）→ 模块 1（解剖结构）→ 模块 2（高效刺激、形体审美与拉伸）→ 模块 3（营养原料）→ 模块 4（性能力输出）→ 模块 5（全维整合）
 */
export function FitnessCourse({ completedModuleIds, onCompleteModule, onGainExp }) {
  return (
    <FitnessCurriculum
      completedModuleIds={completedModuleIds}
      onCompleteModule={onCompleteModule}
      onGainExp={onGainExp}
    />
  );
}
