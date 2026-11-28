import React, { useMemo, useState } from 'react';
import { ANATOMICAL_MUSCLES } from '../../fitness/fitness-data.js';

const muscleMap = new Map(ANATOMICAL_MUSCLES.map(m => [m.id, m]));

const FRONT_UPPER_IDS = new Set([
  'pectoralis_major',
  'deltoids',
  'biceps_brachii',
  'serratus_anterior',
  'pectoralis_minor',
  'trapezius',
]);
const FRONT_LOWER_IDS = new Set([
  'rectus_abdominis',
  'obliques',
  'iliopsoas',
  'adductors',
  'quadriceps',
  'transversus_abdominis',
  'diaphragm',
  'pelvic_floor',
]);
const BACK_UPPER_IDS = new Set([
  'trapezius',
  'deltoids',
  'triceps_brachii',
  'latissimus_dorsi',
  'erector_spinae',
  'multifidus',
]);
const BACK_LOWER_IDS = new Set([
  'gluteus_medius',
  'gluteus_maximus',
  'piriformis',
  'hamstrings',
  'calves',
]);

/**
 * 临床级高精度矢量人体解剖图谱（前侧 + 后侧 + 深层核心/骨骼透视）
 * 采用肌束纹理走向、肌腱附着点、骨性标志与分段高光，支持全肌群交互拾取
 */
export function MuscleWikiMap({
  selectedMuscleId = '',
  layerFilter = 'all',
  onSelectMuscle,
  compact = false,
}) {
  const [hoveredId, setHoveredId] = useState(null);
  const [viewSide, setViewSide] = useState('both'); // 'both' | 'front' | 'back'

  const showDeep =
    layerFilter === 'deep' ||
    layerFilter === 'core' ||
    layerFilter === 'pelvic' ||
    ['transversus_abdominis', 'diaphragm', 'multifidus', 'pelvic_floor', 'pectoralis_minor', 'iliopsoas', 'piriformis'].includes(selectedMuscleId);

  const showSkeleton = layerFilter === 'skeleton';
  const showSuperficial = !['core', 'pelvic', 'skeleton'].includes(layerFilter);

  const isDimmedByFilter = id => {
    if (layerFilter === 'all' || layerFilter === 'deep') return false;
    if (layerFilter === 'upper') return !(FRONT_UPPER_IDS.has(id) || BACK_UPPER_IDS.has(id));
    if (layerFilter === 'lower') return !(FRONT_LOWER_IDS.has(id) || BACK_LOWER_IDS.has(id));
    if (layerFilter === 'core') {
      return !['transversus_abdominis', 'diaphragm', 'multifidus', 'pelvic_floor', 'rectus_abdominis', 'obliques', 'erector_spinae'].includes(id);
    }
    if (layerFilter === 'pelvic') {
      return !['pelvic_floor', 'iliopsoas', 'piriformis', 'gluteus_maximus', 'gluteus_medius', 'adductors'].includes(id);
    }
    return false;
  };

  const getFill = (id, isDeep = false) => {
    const selected = selectedMuscleId === id;
    const hovered = hoveredId === id;
    if (selected) return isDeep ? 'url(#deepSelectedGrad)' : 'url(#muscleSelectedGrad)';
    if (hovered) return isDeep ? 'url(#deepHoverGrad)' : 'url(#muscleHoverGrad)';
    return isDeep ? 'url(#deepRestGrad)' : 'url(#muscleRestGrad)';
  };

  const getStyle = (id, isDeep = false) => {
    const selected = selectedMuscleId === id;
    const hovered = hoveredId === id;
    const dimmed = isDimmedByFilter(id);
    return {
      fill: getFill(id, isDeep),
      stroke: selected ? '#FFFFFF' : hovered ? '#FCA5A5' : isDeep ? '#818CF8' : '#E2E8F0',
      strokeWidth: selected ? 2.1 : hovered ? 1.6 : 1.05,
      strokeLinejoin: 'round',
      opacity: dimmed ? 0.28 : isDeep && showDeep ? 0.94 : 0.92,
      filter: selected ? 'url(#activeMuscleGlow)' : undefined,
      cursor: 'pointer',
      transition: 'opacity 0.18s ease, stroke 0.18s ease, stroke-width 0.18s ease',
    };
  };

  const bind = id => ({
    role: 'button',
    tabIndex: 0,
    'aria-label': muscleMap.get(id)?.name || id,
    onMouseEnter: () => setHoveredId(id),
    onMouseLeave: () => setHoveredId(curr => (curr === id ? null : curr)),
    onClick: e => {
      e.stopPropagation();
      onSelectMuscle?.(id);
    },
    onKeyDown: e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onSelectMuscle?.(id);
      }
    },
  });

  const activeHoverMuscle = useMemo(() => {
    const id = hoveredId || selectedMuscleId;
    return id ? muscleMap.get(id) : null;
  }, [hoveredId, selectedMuscleId]);

  const viewBox =
    viewSide === 'front'
      ? '15 0 390 735'
      : viewSide === 'back'
      ? '415 0 390 735'
      : '0 0 820 735';

  return (
    <div className={`mw-atlas-wrap ${compact ? 'is-compact' : ''}`}>
      <div className="mw-atlas-bar">
        <div className="mw-atlas-seg" role="group" aria-label="视角切换">
          <button
            type="button"
            className={viewSide === 'both' ? 'is-active' : ''}
            onClick={() => setViewSide('both')}
          >
            前/背双面
          </button>
          <button
            type="button"
            className={viewSide === 'front' ? 'is-active' : ''}
            onClick={() => setViewSide('front')}
          >
            前侧视图
          </button>
          <button
            type="button"
            className={viewSide === 'back' ? 'is-active' : ''}
            onClick={() => setViewSide('back')}
          >
            后侧视图
          </button>
        </div>

        <div className="mw-atlas-pill">
          {activeHoverMuscle ? (
            <>
              <span className="mw-pill-dot" />
              <strong>{activeHoverMuscle.name}</strong>
              <span className="mw-pill-sub">{activeHoverMuscle.layer || '表层动力肌'}</span>
            </>
          ) : (
            <span className="mw-pill-muted">点击或悬停任意肌群查看起止点与力学解析</span>
          )}
        </div>
      </div>

      <svg
        viewBox={viewBox}
        className="mw-svg-canvas"
        role="img"
        aria-label="高精度矢量双面人体肌肉解剖图谱"
      >
        <defs>
          <linearGradient id="bodyBaseGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#262C36" />
            <stop offset="50%" stopColor="#1B2028" />
            <stop offset="100%" stopColor="#12161C" />
          </linearGradient>

          <linearGradient id="muscleRestGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#863339" />
            <stop offset="55%" stopColor="#662429" />
            <stop offset="100%" stopColor="#4A191D" />
          </linearGradient>

          <linearGradient id="muscleHoverGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#DC4545" />
            <stop offset="100%" stopColor="#9E2222" />
          </linearGradient>

          <linearGradient id="muscleSelectedGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F87171" />
            <stop offset="50%" stopColor="#EF4444" />
            <stop offset="100%" stopColor="#B91C1C" />
          </linearGradient>

          <linearGradient id="deepRestGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4F46E5" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#1E1B4B" stopOpacity="0.9" />
          </linearGradient>

          <linearGradient id="deepHoverGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#818CF8" />
            <stop offset="100%" stopColor="#4338CA" />
          </linearGradient>

          <linearGradient id="deepSelectedGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>

          <linearGradient id="boneTendonGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#EFE8D8" />
            <stop offset="100%" stopColor="#B8AFA0" />
          </linearGradient>

          <filter id="activeMuscleGlow" x="-18%" y="-18%" width="136%" height="136%">
            <feDropShadow dx="0" dy="0" stdDeviation="4.5" floodColor="#F87171" floodOpacity="0.72" />
          </filter>
        </defs>

        {/* ===================== ANTERIOR (前侧视角 x=210) ===================== */}
        {viewSide !== 'back' && (
          <g className="mw-view-front">
            <text x="210" y="24" textAnchor="middle" fill="#9CA3AF" fontSize="12" fontWeight="700" letterSpacing="2">
              ANTERIOR · 正面解剖
            </text>

            {/* 底层人体雕塑轮廓：头、颈、躯干、四肢与关节立体暗面 */}
            <path
              d="M190,42 C190,28 230,28 230,42 C233,56 230,74 225,84 C221,90 219,96 221,105 L245,116 C272,123 292,135 301,158 L322,226 L342,300 L351,334 C355,346 355,363 347,372 C341,376 334,370 334,358 L332,340 L325,358 C321,363 317,358 319,346 L325,314 L298,236 L284,186 L280,224 C280,256 271,286 272,312 C278,342 288,386 286,442 L274,522 L277,584 L268,654 L274,698 C275,711 258,714 249,705 L242,672 L244,610 L236,530 L226,440 L216,386 L210,382 L204,386 L194,440 L184,530 L176,610 L178,672 L171,705 C162,714 145,711 146,698 L152,654 L143,584 L146,522 L134,442 C132,386 142,342 148,312 C149,286 140,256 140,224 L136,186 L122,236 L95,314 L101,346 C103,358 99,363 95,358 L88,340 L86,358 C86,370 79,376 73,372 C65,363 65,346 69,334 L78,300 L98,226 L119,158 C128,135 148,123 175,116 L199,105 C201,96 199,90 195,84 C190,74 187,56 190,42 Z"
              fill="url(#bodyBaseGrad)"
              stroke="#94A3B8"
              strokeWidth="1.6"
            />
            {/* 面部轮廓与胸锁乳突肌微线 */}
            <path d="M198,98 L210,126 L222,98" fill="none" stroke="rgba(203,213,225,0.28)" strokeWidth="1.2" />
            <path d="M196,62 Q210,69 224,62" fill="none" stroke="rgba(203,213,225,0.2)" strokeWidth="1" />

            {/* 锁骨 + 胸骨（骨性标志） */}
            <g pointerEvents="none" opacity={showSkeleton ? 0.96 : 0.72}>
              <path d="M206,125 Q176,122 144,132 Q140,134 143,138 Q175,129 206,131 Z" fill="url(#boneTendonGrad)" stroke="#475569" strokeWidth="0.7" />
              <path d="M214,125 Q244,122 276,132 Q280,134 277,138 Q245,129 214,131 Z" fill="url(#boneTendonGrad)" stroke="#475569" strokeWidth="0.7" />
              <path d="M206,126 L214,126 L213,186 L210,194 L207,186 Z" fill="url(#boneTendonGrad)" opacity="0.7" />
            </g>

            {/* 浅层肌肉群（前侧） */}
            {showSuperficial && (
              <g>
                {/* 上斜方肌前缘（Trapezius） */}
                <g {...bind('trapezius')}>
                  <path d="M197,104 C188,116 168,124 148,131 L176,124 L199,115 Z" style={getStyle('trapezius')} />
                  <path d="M223,104 C232,116 252,124 272,131 L244,124 L221,115 Z" style={getStyle('trapezius')} />
                </g>

                {/* 胸大肌（Pectoralis Major）带扇形肌纤维纹路 */}
                <g {...bind('pectoralis_major')}>
                  <path d="M208,133 L152,135 C144,146 142,167 148,184 C162,196 187,199 207,188 L208,133 Z" style={getStyle('pectoralis_major')} />
                  <path d="M212,133 L268,135 C276,146 278,167 272,184 C258,196 233,199 213,188 L212,133 Z" style={getStyle('pectoralis_major')} />
                  <g className="mw-fibers" pointerEvents="none">
                    <path d="M205,142 Q178,148 150,152 M205,158 Q177,162 148,162 M205,174 Q179,176 151,170" />
                    <path d="M215,142 Q242,148 270,152 M215,158 Q243,162 272,162 M215,174 Q241,176 269,170" />
                  </g>
                </g>

                {/* 三角肌前束/中束（Deltoids） */}
                <g {...bind('deltoids')}>
                  <path d="M148,131 C126,136 113,154 115,177 C121,192 135,193 145,179 C147,164 149,145 148,131 Z" style={getStyle('deltoids')} />
                  <path d="M272,131 C294,136 307,154 305,177 C299,192 285,193 275,179 C273,164 271,145 272,131 Z" style={getStyle('deltoids')} />
                  <g className="mw-fibers" pointerEvents="none">
                    <path d="M141,139 Q131,158 128,181 M131,143 Q121,160 121,178" />
                    <path d="M279,139 Q289,158 292,181 M289,143 Q299,160 299,178" />
                  </g>
                </g>

                {/* 肱二头肌（Biceps Brachii） */}
                <g {...bind('biceps_brachii')}>
                  <path d="M120,185 C111,206 105,227 110,247 C118,256 128,253 135,238 C139,218 140,198 135,183 Z" style={getStyle('biceps_brachii')} />
                  <path d="M300,185 C309,206 315,227 310,247 C302,256 292,253 285,238 C281,218 280,198 285,183 Z" style={getStyle('biceps_brachii')} />
                  <g className="mw-fibers" pointerEvents="none">
                    <path d="M127,188 Q123,218 121,246" />
                    <path d="M293,188 Q297,218 299,246" />
                  </g>
                </g>

                {/* 前锯肌（Serratus Anterior）锯齿状指突 */}
                <g {...bind('serratus_anterior')}>
                  <path d="M144,186 C152,193 158,200 158,210 L146,204 C153,212 157,219 156,229 L144,221 C150,229 152,237 150,245 L140,234 Z" style={getStyle('serratus_anterior')} />
                  <path d="M276,186 C268,193 262,200 262,210 L274,204 C267,212 263,219 264,229 L276,221 C270,229 268,237 270,245 L280,234 Z" style={getStyle('serratus_anterior')} />
                </g>

                {/* 腹直肌（Rectus Abdominis）白线与腱划分格 */}
                <g {...bind('rectus_abdominis')}>
                  <path d="M181,196 C191,194 202,193 207,194 L207,223 L179,221 Z" style={getStyle('rectus_abdominis')} />
                  <path d="M239,196 C229,194 218,193 213,194 L213,223 L241,221 Z" style={getStyle('rectus_abdominis')} />
                  <path d="M179,226 L207,227 L207,255 L178,252 Z" style={getStyle('rectus_abdominis')} />
                  <path d="M241,226 L213,227 L213,255 L242,252 Z" style={getStyle('rectus_abdominis')} />
                  <path d="M178,258 L207,260 L207,288 L181,284 Z" style={getStyle('rectus_abdominis')} />
                  <path d="M242,258 L213,260 L213,288 L239,284 Z" style={getStyle('rectus_abdominis')} />
                  <path d="M182,290 L207,293 L208,339 C197,334 188,316 182,290 Z" style={getStyle('rectus_abdominis')} />
                  <path d="M238,290 L213,293 L212,339 C223,334 232,316 238,290 Z" style={getStyle('rectus_abdominis')} />
                </g>
                {/* 腹白线与腱划高光 */}
                <path d="M210,192 L210,342" stroke="url(#boneTendonGrad)" strokeWidth="1.8" opacity="0.65" pointerEvents="none" />

                {/* 腹斜肌（Obliques） */}
                <g {...bind('obliques')}>
                  <path d="M150,214 L176,204 L177,294 C166,296 154,301 148,308 C144,274 142,240 150,214 Z" style={getStyle('obliques')} />
                  <path d="M270,214 L244,204 L243,294 C254,296 266,301 272,308 C276,274 278,240 270,214 Z" style={getStyle('obliques')} />
                  <g className="mw-fibers" pointerEvents="none">
                    <path d="M153,234 L172,247 M152,254 L172,268 M153,275 L173,290" />
                    <path d="M267,234 L248,247 M268,254 L248,268 M267,275 L247,290" />
                  </g>
                </g>

                {/* 内收肌群（Adductors） */}
                <g {...bind('adductors')}>
                  <path d="M204,358 L186,356 C181,384 184,422 195,456 C203,432 206,392 204,358 Z" style={getStyle('adductors')} />
                  <path d="M216,358 L234,356 C239,384 236,422 225,456 C217,432 214,392 216,358 Z" style={getStyle('adductors')} />
                </g>

                {/* 股四头肌（Quadriceps）：分束描摹股直肌、股外侧肌与股内侧肌水滴头 */}
                <g {...bind('quadriceps')}>
                  {/* 股外侧肌 + 股直肌（左） */}
                  <path d="M148,328 C136,368 138,426 152,474 L168,476 C164,426 162,374 168,338 Z" style={getStyle('quadriceps')} />
                  <path d="M168,338 L184,344 C187,390 185,436 177,474 L166,474 C164,426 164,376 168,338 Z" style={getStyle('quadriceps')} />
                  <path d="M184,392 C194,418 197,450 190,478 L175,478 C178,448 182,418 184,392 Z" style={getStyle('quadriceps')} />
                  {/* 股外侧肌 + 股直肌（右） */}
                  <path d="M272,328 C284,368 282,426 268,474 L252,476 C256,426 258,374 252,338 Z" style={getStyle('quadriceps')} />
                  <path d="M252,338 L236,344 C233,390 235,436 243,474 L254,474 C256,426 256,376 252,338 Z" style={getStyle('quadriceps')} />
                  <path d="M236,392 C226,418 223,450 230,478 L245,478 C242,448 238,418 236,392 Z" style={getStyle('quadriceps')} />
                  <g className="mw-fibers" pointerEvents="none">
                    <path d="M150,356 Q151,408 159,456 M174,358 L173,454 M270,356 Q269,408 261,456 M246,358 L247,454" />
                  </g>
                </g>

                {/* 髌骨与髌腱（骨性标志） */}
                <g pointerEvents="none" opacity={showSkeleton ? 0.98 : 0.78}>
                  <ellipse cx="168" cy="494" rx="11" ry="12" fill="url(#boneTendonGrad)" stroke="#475569" strokeWidth="1" />
                  <path d="M164,506 L172,506 L170,530 L166,530 Z" fill="url(#boneTendonGrad)" opacity="0.8" />
                  <ellipse cx="252" cy="494" rx="11" ry="12" fill="url(#boneTendonGrad)" stroke="#475569" strokeWidth="1" />
                  <path d="M248,506 L256,506 L254,530 L250,530 Z" fill="url(#boneTendonGrad)" opacity="0.8" />
                </g>

                {/* 小腿肌群（前外侧/腓肠肌内侧缘） */}
                <g {...bind('calves')}>
                  <path d="M148,530 C138,560 139,595 148,622 C154,606 156,574 155,540 Z" style={getStyle('calves')} />
                  <path d="M174,536 C181,564 180,594 173,618 C168,596 168,566 174,536 Z" style={getStyle('calves')} />
                  <path d="M272,530 C282,560 281,595 272,622 C266,606 264,574 265,540 Z" style={getStyle('calves')} />
                  <path d="M246,536 C239,564 240,594 247,618 C252,596 252,566 246,536 Z" style={getStyle('calves')} />
                </g>
              </g>
            )}

            {/* 骨骼系统叠层（仅在“骨骼/关节”过滤时强显示） */}
            {showSkeleton && (
              <g pointerEvents="none" opacity="0.9">
                <g stroke="#E9E2D2" strokeWidth="3.2" strokeLinecap="round" fill="none">
                  {/* 胸廓肋骨 */}
                  <path d="M172,148 Q210,160 248,148 M166,164 Q210,178 254,164 M164,180 Q210,196 256,180 M169,196 Q210,210 251,196" strokeWidth="2.2" opacity="0.72" />
                  {/* 上臂/前臂骨 */}
                  <line x1="138" y1="142" x2="118" y2="254" />
                  <line x1="118" y1="254" x2="96" y2="332" />
                  <line x1="282" y1="142" x2="302" y2="254" />
                  <line x1="302" y1="254" x2="324" y2="332" />
                  {/* 股骨与胫骨 */}
                  <line x1="168" y1="336" x2="168" y2="492" strokeWidth="4" />
                  <line x1="168" y1="504" x2="162" y2="668" strokeWidth="3.4" />
                  <line x1="252" y1="336" x2="252" y2="492" strokeWidth="4" />
                  <line x1="252" y1="504" x2="258" y2="668" strokeWidth="3.4" />
                </g>
                {/* 骨盆环 */}
                <path d="M164,296 C152,318 164,344 196,348 L210,336 L224,348 C256,344 268,318 256,296 C242,310 226,314 210,310 C194,314 178,310 164,296 Z" fill="rgba(233,226,210,0.22)" stroke="#E9E2D2" strokeWidth="1.6" />
                {/* 关节球窝/铰链节点 */}
                {[
                  [138, 142], [282, 142],
                  [118, 254], [302, 254],
                  [168, 334], [252, 334],
                  [168, 494], [252, 494],
                ].map(([cx, cy], idx) => (
                  <circle key={idx} cx={cx} cy={cy} r="5.5" fill="#F59E0B" stroke="#0F1114" strokeWidth="1.5" />
                ))}
              </g>
            )}

            {/* 深层肌肉透视层（前侧：胸小肌、膈肌、腹横肌、髂腰肌、盆底肌） */}
            {showDeep && (
              <g>
                {/* 胸小肌 */}
                <g {...bind('pectoralis_minor')}>
                  <path d="M150,142 L182,164 L178,176 L146,149 Z" style={getStyle('pectoralis_minor', true)} />
                  <path d="M270,142 L238,164 L242,176 L274,149 Z" style={getStyle('pectoralis_minor', true)} />
                </g>
                {/* 膈肌穹顶（核心圆筒顶盖） */}
                <g {...bind('diaphragm')}>
                  <path d="M165,212 C180,185 240,185 255,212 C240,202 180,202 165,212 Z" style={getStyle('diaphragm', true)} />
                </g>
                {/* 腹横肌（深层腹带环绕） */}
                <g {...bind('transversus_abdominis')}>
                  <path d="M160,224 Q210,218 260,224 L256,294 Q210,301 164,294 Z" style={getStyle('transversus_abdominis', true)} />
                  <g className="mw-fibers" pointerEvents="none">
                    <path d="M166,242 Q210,238 254,242 M165,260 Q210,256 255,260 M166,278 Q210,275 254,278" />
                  </g>
                </g>
                {/* 髂腰肌（Iliopsoas） */}
                <g {...bind('iliopsoas')}>
                  <path d="M196,264 C180,296 172,328 176,368 L188,370 C190,334 196,298 202,268 Z" style={getStyle('iliopsoas', true)} />
                  <path d="M224,264 C240,296 248,328 244,368 L232,370 C230,334 224,298 218,268 Z" style={getStyle('iliopsoas', true)} />
                </g>
                {/* 盆底肌群（核心圆筒底座） */}
                <g {...bind('pelvic_floor')}>
                  <path d="M182,340 Q210,368 238,340 Q210,350 182,340 Z" style={getStyle('pelvic_floor', true)} />
                </g>
              </g>
            )}
          </g>
        )}

        {/* 中央冷淡技术分割线 */}
        {viewSide === 'both' && (
          <line x1="410" y1="36" x2="410" y2="705" stroke="rgba(255,255,255,0.08)" strokeDasharray="4 6" />
        )}

        {/* ===================== POSTERIOR (后侧视角 x=610) ===================== */}
        {viewSide !== 'front' && (
          <g className="mw-view-back">
            <text x="610" y="24" textAnchor="middle" fill="#9CA3AF" fontSize="12" fontWeight="700" letterSpacing="2">
              POSTERIOR · 背面解剖
            </text>

            {/* 底层人体雕塑轮廓 */}
            <path
              d="M590,42 C590,28 630,28 630,42 C633,56 630,74 625,84 C621,90 619,96 621,105 L645,116 C672,123 692,135 701,158 L722,226 L742,300 L751,334 C755,346 755,363 747,372 C741,376 734,370 734,358 L732,340 L725,358 C721,363 717,358 719,346 L725,314 L698,236 L684,186 L680,224 C680,256 671,286 672,312 C678,342 688,386 686,442 L674,522 L677,584 L668,654 L674,698 C675,711 658,714 649,705 L642,672 L644,610 L636,530 L626,440 L616,386 L610,382 L604,386 L594,440 L584,530 L576,610 L578,672 L571,705 C562,714 545,711 546,698 L552,654 L543,584 L546,522 L534,442 C532,386 542,342 548,312 C549,286 540,256 540,224 L536,186 L522,236 L495,314 L501,346 C503,358 499,363 495,358 L488,340 L486,358 C486,370 479,376 473,372 C465,363 465,346 469,334 L478,300 L498,226 L519,158 C528,135 548,123 575,116 L599,105 C601,96 599,90 595,84 C590,74 587,56 590,42 Z"
              fill="url(#bodyBaseGrad)"
              stroke="#94A3B8"
              strokeWidth="1.6"
            />
            {/* 后脑发际线与颈项沟 */}
            <path d="M594,68 Q610,75 626,68" fill="none" stroke="rgba(203,213,225,0.22)" strokeWidth="1" />

            {/* 浅层肌肉群（后侧） */}
            {showSuperficial && (
              <g>
                {/* 斜方肌（上/中/下束钻石形态 Trapezius） */}
                <g {...bind('trapezius')}>
                  <path d="M600,96 L620,96 L632,118 L668,131 L638,162 L610,228 L582,162 L552,131 L588,118 Z" style={getStyle('trapezius')} />
                  <g className="mw-fibers" pointerEvents="none">
                    <path d="M598,114 Q578,126 560,132 M604,136 Q586,142 574,145 M606,162 L590,152" />
                    <path d="M622,114 Q642,126 660,132 M616,136 Q634,142 646,145 M614,162 L630,152" />
                  </g>
                </g>

                {/* 三角肌后束（Deltoids） */}
                <g {...bind('deltoids')}>
                  <path d="M550,132 C527,138 514,157 517,179 C524,193 539,192 548,177 C551,161 551,146 550,132 Z" style={getStyle('deltoids')} />
                  <path d="M670,132 C693,138 706,157 703,179 C696,193 681,192 672,177 C669,161 669,146 670,132 Z" style={getStyle('deltoids')} />
                </g>

                {/* 肱三头肌（Triceps Brachii：长头+外侧头马蹄状） */}
                <g {...bind('triceps_brachii')}>
                  <path d="M521,185 C512,208 507,230 512,250 C521,256 531,252 537,236 C542,217 542,197 536,182 Z" style={getStyle('triceps_brachii')} />
                  <path d="M699,185 C708,208 713,230 708,250 C699,256 689,252 683,236 C678,217 678,197 684,182 Z" style={getStyle('triceps_brachii')} />
                  <g className="mw-fibers" pointerEvents="none">
                    <path d="M528,190 L524,228 M524,228 L517,246 M524,228 L532,244" />
                    <path d="M692,190 L696,228 M696,228 L703,246 M696,228 L688,244" />
                  </g>
                </g>

                {/* 背阔肌（Latissimus Dorsi）倒三角扇面 */}
                <g {...bind('latissimus_dorsi')}>
                  <path d="M550,174 C544,205 552,238 564,264 L594,284 L605,232 L582,166 Z" style={getStyle('latissimus_dorsi')} />
                  <path d="M670,174 C676,205 668,238 656,264 L626,284 L615,232 L638,166 Z" style={getStyle('latissimus_dorsi')} />
                  <g className="mw-fibers" pointerEvents="none">
                    <path d="M552,188 Q576,214 596,246 M557,214 Q578,236 594,264" />
                    <path d="M668,188 Q644,214 624,246 M663,214 Q642,236 626,264" />
                  </g>
                </g>

                {/* 竖脊肌（Erector Spinae）柱状肌腹 */}
                <g {...bind('erector_spinae')}>
                  <path d="M594,204 L607,204 L607,298 L586,294 Z" style={getStyle('erector_spinae')} />
                  <path d="M626,204 L613,204 L613,298 L634,294 Z" style={getStyle('erector_spinae')} />
                </g>
                {/* 胸腰筋膜菱形腱膜（骨性/筋膜标志） */}
                <path d="M610,236 L628,274 L610,308 L592,274 Z" fill="rgba(233,226,210,0.16)" stroke="#CBD5E1" strokeWidth="0.9" pointerEvents="none" />

                {/* 臀中肌（Gluteus Medius） */}
                <g {...bind('gluteus_medius')}>
                  <path d="M556,298 C547,312 544,328 548,342 L575,326 L588,302 Z" style={getStyle('gluteus_medius')} />
                  <path d="M664,298 C673,312 676,328 672,342 L645,326 L632,302 Z" style={getStyle('gluteus_medius')} />
                </g>

                {/* 臀大肌（Gluteus Maximus） */}
                <g {...bind('gluteus_maximus')}>
                  <path d="M550,336 C541,364 547,396 574,404 C595,406 606,389 608,358 L594,312 L564,318 Z" style={getStyle('gluteus_maximus')} />
                  <path d="M670,336 C679,364 673,396 646,404 C625,406 614,389 612,358 L626,312 L656,318 Z" style={getStyle('gluteus_maximus')} />
                  <g className="mw-fibers" pointerEvents="none">
                    <path d="M598,328 Q574,344 552,360 M602,354 Q578,369 558,384" />
                    <path d="M622,328 Q646,344 668,360 M618,354 Q642,369 662,384" />
                  </g>
                </g>

                {/* 腘绳肌群（Hamstrings：半腱/半膜/股二头肌双束） */}
                <g {...bind('hamstrings')}>
                  <path d="M548,402 C540,432 544,468 553,496 L569,494 C567,462 567,430 573,404 Z" style={getStyle('hamstrings')} />
                  <path d="M574,404 C569,432 569,464 574,494 L591,492 C597,460 598,426 593,398 Z" style={getStyle('hamstrings')} />
                  <path d="M672,402 C680,432 676,468 667,496 L651,494 C653,462 653,430 647,404 Z" style={getStyle('hamstrings')} />
                  <path d="M646,404 C651,432 651,464 646,494 L629,492 C623,460 622,426 627,398 Z" style={getStyle('hamstrings')} />
                </g>

                {/* 小腿腓肠肌双头与比目鱼肌（Calves） */}
                <g {...bind('calves')}>
                  <path d="M547,524 C537,556 540,590 554,606 L565,586 L564,524 Z" style={getStyle('calves')} />
                  <path d="M566,524 L567,586 L578,604 C584,584 584,552 574,524 Z" style={getStyle('calves')} />
                  <path d="M673,524 C683,556 680,590 666,606 L655,586 L656,524 Z" style={getStyle('calves')} />
                  <path d="M654,524 L653,586 L642,604 C636,584 636,552 646,524 Z" style={getStyle('calves')} />
                </g>
                {/* 跟腱（Achilles Tendon）骨性标志 */}
                <g pointerEvents="none" opacity={showSkeleton ? 0.98 : 0.78}>
                  <path d="M556,604 L574,604 L568,668 L560,668 Z" fill="url(#boneTendonGrad)" stroke="#475569" strokeWidth="0.7" />
                  <path d="M644,604 L662,604 L658,668 L650,668 Z" fill="url(#boneTendonGrad)" stroke="#475569" strokeWidth="0.7" />
                </g>
              </g>
            )}

            {/* 背面脊柱骨骼叠加 */}
            {showSkeleton && (
              <g pointerEvents="none" opacity="0.92">
                {Array.from({ length: 18 }).map((_, idx) => (
                  <rect
                    key={idx}
                    x="605"
                    y={104 + idx * 12}
                    width="10"
                    height="7"
                    rx="2"
                    fill="#E9E2D2"
                    stroke="#475569"
                    strokeWidth="0.7"
                  />
                ))}
                {/* 肩胛骨轮廓 */}
                <path d="M562,138 L592,146 L576,204 Z" fill="rgba(233,226,210,0.22)" stroke="#E9E2D2" strokeWidth="1.5" />
                <path d="M658,138 L628,146 L644,204 Z" fill="rgba(233,226,210,0.22)" stroke="#E9E2D2" strokeWidth="1.5" />
              </g>
            )}

            {/* 深层肌肉透视层（后侧：多裂肌、梨状肌） */}
            {showDeep && (
              <g>
                {/* 多裂肌（Multifidus 脊柱旁短羽状深稳定肌） */}
                <g {...bind('multifidus')}>
                  <path d="M602,216 L609,216 L609,306 L598,302 Z" style={getStyle('multifidus', true)} />
                  <path d="M618,216 L611,216 L611,306 L622,302 Z" style={getStyle('multifidus', true)} />
                  <g className="mw-fibers" pointerEvents="none">
                    <path d="M600,236 L608,226 M600,256 L608,246 M600,276 L608,266 M600,296 L608,286" />
                    <path d="M620,236 L612,226 M620,256 L612,246 M620,276 L612,266 M620,296 L612,286" />
                  </g>
                </g>

                {/* 梨状肌（Piriformis 深髋外旋肌） */}
                <g {...bind('piriformis')}>
                  <path d="M601,346 C586,350 568,360 554,370 L560,382 C576,374 592,366 604,360 Z" style={getStyle('piriformis', true)} />
                  <path d="M619,346 C634,350 652,360 666,370 L660,382 C644,374 628,366 616,360 Z" style={getStyle('piriformis', true)} />
                </g>
              </g>
            )}
          </g>
        )}
      </svg>
    </div>
  );
}
