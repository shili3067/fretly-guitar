import { useState } from 'react';
import { RADAR_AXES, getLiquidBlendColor } from '../../perfumery/perfumery-data.js';
import { PerfumeIcon } from './PerfumeryIcons.jsx';

// 1. 实验室刻度烧杯：动态液面高度、加权混色、微泡浮动与搅拌旋涡
export function LiquidBeaker({ formula, totalDrops, isStirring, onStir }) {
  const liquidColor = getLiquidBlendColor(formula);
  const fillPct = Math.min(92, Math.max(6, (totalDrops / 120) * 85));

  return (
    <div className={`ps-beaker-container ${isStirring ? 'stirring' : ''}`}>
      <div className="ps-beaker-glass">
        {/* 烧杯刻度线 */}
        <div className="ps-beaker-ticks">
          <span className="tick t100"><i></i> 100ml</span>
          <span className="tick t80"><i></i> 80ml</span>
          <span className="tick t60"><i></i> 60ml</span>
          <span className="tick t40"><i></i> 40ml</span>
          <span className="tick t20"><i></i> 20ml</span>
        </div>

        {/* 玻璃烧杯反光条 */}
        <div className="ps-glass-glare"></div>

        {/* 液体层 */}
        <div
          className="ps-beaker-liquid"
          style={{
            height: `${totalDrops > 0 ? fillPct : 0}%`,
            background: `linear-gradient(180deg, ${liquidColor} 0%, rgba(20, 16, 28, 0.95) 100%)`,
            boxShadow: totalDrops > 0 ? `0 0 35px ${liquidColor}` : 'none',
          }}
        >
          {/* 液面弯月弧度与波纹 */}
          <div className="ps-liquid-surface" style={{ background: liquidColor }}>
            <span className="wave-crest w1"></span>
            <span className="wave-crest w2"></span>
          </div>

          {/* 液体内部悬浮香气粒子 */}
          {totalDrops > 0 && (
            <div className="ps-liquid-bubbles">
              <span className="bubble b1"></span>
              <span className="bubble b2"></span>
              <span className="bubble b3"></span>
              <span className="bubble b4"></span>
              <span className="bubble b5"></span>
            </div>
          )}

          {/* 搅拌漩涡 */}
          {isStirring && <div className="ps-liquid-vortex"></div>}
        </div>

        {/* 搅拌玻璃棒 */}
        <div className="ps-stirring-rod">
          <div className="rod-glass"></div>
        </div>
      </div>

      <div className="ps-beaker-footer">
        <div className="ps-beaker-metric">
          <span className="val">{totalDrops}</span>
          <span className="unit">滴单体 (约 {(totalDrops * 0.05).toFixed(1)}ml)</span>
        </div>
        <button
          type="button"
          className={`btn btn-sm ${isStirring ? 'btn-warning' : 'btn-outline-warning'} ps-stir-btn`}
          onClick={onStir}
          disabled={totalDrops === 0 || isStirring}
        >
          <PerfumeIcon name="stir" size={14} style={{ marginRight: 6 }} />
          {isStirring ? '正在调和...' : '玻璃棒搅拌'}
        </button>
      </div>
    </div>
  );
}

// 2. 黄金三角挥发金字塔状态器
export function GoldenPyramid({ pyramidStatus }) {
  const { top = 0, heart = 0, base = 0 } = pyramidStatus;

  return (
    <div className="ps-pyramid-card">
      <div className="ps-pyramid-visual">
        <div className="pyramid-tier tier-top" style={{ flexGrow: Math.max(1, top) }}>
          <div className="tier-content">
            <span className="tier-name">前调 (Top)</span>
            <span className="tier-pct">{top}%</span>
            <span className="tier-ideal">黄金基准: 25%</span>
          </div>
        </div>
        <div className="pyramid-tier tier-heart" style={{ flexGrow: Math.max(1, heart) }}>
          <div className="tier-content">
            <span className="tier-name">中调 (Heart)</span>
            <span className="tier-pct">{heart}%</span>
            <span className="tier-ideal">黄金基准: 40%</span>
          </div>
        </div>
        <div className="pyramid-tier tier-base" style={{ flexGrow: Math.max(1, base) }}>
          <div className="tier-content">
            <span className="tier-name">后调 (Base)</span>
            <span className="tier-pct">{base}%</span>
            <span className="tier-ideal">黄金基准: 35%</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// 3. 七轴嗅觉蛛网雷达图
export function AromaRadar({ userVector, targetVector, targetName, size = 260 }) {
  const center = size / 2;
  const radius = (size / 2) - 34;
  const numAxes = RADAR_AXES.length;
  const angleStep = (Math.PI * 2) / numAxes;

  function getPoint(axisIndex, value) {
    const angle = axisIndex * angleStep - Math.PI / 2;
    const r = (Math.min(100, Math.max(0, value)) / 100) * radius;
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle),
    };
  }

  const rings = [0.25, 0.5, 0.75, 1];

  const userPoints = RADAR_AXES.map((axis, i) => getPoint(i, userVector[axis.key] ?? 0));
  const userPath = userPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') + ' Z';

  const targetPoints = targetVector ? RADAR_AXES.map((axis, i) => getPoint(i, targetVector[axis.key] ?? 0)) : null;
  const targetPath = targetPoints ? targetPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') + ' Z' : null;

  return (
    <div className="ps-radar-wrapper">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="ps-radar-svg" role="img" aria-label="香调轮廓对比">
        {rings.map((ring, idx) => {
          const ringPoints = RADAR_AXES.map((_, i) => {
            const angle = i * angleStep - Math.PI / 2;
            const r = radius * ring;
            return `${center + r * Math.cos(angle)},${center + r * Math.sin(angle)}`;
          }).join(' ');
          return (
            <polygon
              key={idx}
              points={ringPoints}
              fill="none"
              stroke="#433758"
              strokeWidth="1"
              strokeDasharray={idx < rings.length - 1 ? '2 2' : 'none'}
            />
          );
        })}

        {RADAR_AXES.map((axis, i) => {
          const p = getPoint(i, 100);
          return (
            <line
              key={axis.key}
              x1={center}
              y1={center}
              x2={p.x}
              y2={p.y}
              stroke="#433758"
              strokeWidth="1"
            />
          );
        })}

        {targetPath && (
          <path
            d={targetPath}
            fill="rgba(242, 209, 109, 0.08)"
            stroke="#f2d16d"
            strokeWidth="1.8"
            strokeDasharray="4 3"
          />
        )}

        <path
          d={userPath}
          fill="rgba(213, 181, 255, 0.28)"
          stroke="#d5b5ff"
          strokeWidth="2.2"
        />

        {userPoints.map((p, i) => (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r="3.5"
            fill="#d5b5ff"
            stroke="#1a1528"
            strokeWidth="1.5"
          />
        ))}

        {RADAR_AXES.map((axis, i) => {
          const labelDist = radius + 20;
          const angle = i * angleStep - Math.PI / 2;
          const lx = center + labelDist * Math.cos(angle);
          const ly = center + labelDist * Math.sin(angle) + 4;
          return (
            <text
              key={axis.key}
              x={lx}
              y={ly}
              textAnchor="middle"
              className="ps-radar-label"
            >
              {axis.label}
            </text>
          );
        })}
      </svg>
      {targetName && (
        <div className="ps-radar-legend">
          <span className="legend-user"><i /> 当前配方</span>
          <span className="legend-target"><i /> {targetName} 参考</span>
        </div>
      )}
    </div>
  );
}

// 4. 空气挥发时间轴
const times = [[0.25, '15分钟 (前调盛放)'], [0.5, '30分钟 (中调破晓)'], [2, '2小时 (核心灵魂)'], [6, '6小时 (沉稳木质)'], [12, '12小时 (贴肤定香)']];

export function EvaporationTimeline({ timeHour, setTimeHour, activeNotes }) {
  return (
    <section className="ps-evaporation">
      <div className="ps-evap-heading">
        <h4>空气挥发时点推演</h4>
        <span className="ps-evap-desc">模拟喷洒后分子在空气中的逃逸过程</span>
      </div>
      <div className="ps-time-pills">
        {times.map(([hour, label]) => (
          <button
            key={hour}
            type="button"
            className={`btn btn-sm ${timeHour === hour ? 'btn-primary' : 'btn-outline-light'}`}
            onClick={() => setTimeHour(hour)}
          >
            {label}
          </button>
        ))}
      </div>
      {activeNotes.length ? (
        <div className="ps-evap-list">
          {activeNotes.slice(0, 6).map(note => (
            <div key={note.id} className="ps-evap-item">
              <span className="ing-badge" style={{ backgroundColor: note.liquidColor }}></span>
              <span className="ing-name">{note.name}</span>
              <span className="ing-scent">{note.scent}</span>
              <div className="ing-bar-box">
                <div className="ing-bar" style={{ width: `${Math.min(100, note.activeIntensity * 2.5)}%`, backgroundColor: note.liquidColor }}></div>
              </div>
              <span className="ing-pct">{note.activeIntensity}% 强度</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="ps-muted">请先在烧杯中添加原料以推演空气挥发曲线。</p>
      )}
    </section>
  );
}

// 5. 大尺寸高定试香纸卡片与喷雾仪式弹窗 (Large Luxury Blotter Card & Spray Modal)
export function BlotterModal({ isOpen, onClose, review, formulaName, topMatch, profile }) {
  const [copied, setCopied] = useState(false);
  if (!isOpen) return null;

  function handleCopy() {
    const text = `【KILOHOUR 试香纸香评】\n作品：《${formulaName || '私人沙龙配方'}》\n香调：${profile.primaryFamName}\n前调：${review?.pyramidDesc?.top}\n中调：${review?.pyramidDesc?.heart}\n后调：${review?.pyramidDesc?.base}\n意境感悟：${review?.mood}\n嗅觉共鸣：${review?.matchText}`;
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  return (
    <div className="ps-modal-overlay" onClick={onClose}>
      <div className="ps-blotter-modal" onClick={e => e.stopPropagation()}>
        {/* 喷雾动效光环 */}
        <div className="ps-spray-halo">
          <span className="spray-mist m1"></span>
          <span className="spray-mist m2"></span>
          <span className="spray-mist m3"></span>
        </div>

        {/* 大尺寸试香纸实体（象牙白压纹纯棉重磅纸） */}
        <div className="ps-blotter-strip ps-blotter-large">
          <div className="blotter-notch"></div>

          {/* 试香纸顶栏：金箔印章与工坊编号 */}
          <div className="blotter-header">
            <div className="atelier-stamp">
              <span className="stamp-badge"><PerfumeIcon name="crest" size={13} style={{ marginRight: 4 }} /> HAUTE PARFUMERIE</span>
              <span className="stamp-title">KILOHOUR · ATELIER</span>
              <span className="stamp-sub">OFFICIAL BLOTTER STRIP / 官方高定试香纸</span>
            </div>
            <div className="blotter-serial">
              <span className="serial-batch">BATCH #KH-2026</span>
              <span className="blotter-date">{new Date().toLocaleDateString('zh-CN')}</span>
            </div>
          </div>

          {/* 香水名称与主调勋章 */}
          <div className="blotter-title-block">
            <h2 className="blotter-fragrance-name">{formulaName || '无题沙龙配方'}</h2>
            <div className="blotter-family-tag">
              <span className="fam-name">{profile.primaryFamName}</span>
              <span className="fam-dot">•</span>
              <span className="fam-sub">7 维高维嗅觉空间定制</span>
            </div>
          </div>

          {/* 文学级诗意香评卡（大号宋体/衬线，清晰可读） */}
          <blockquote className="blotter-poem">
            <span className="poem-quote-mark">“</span>
            <p className="poem-body">{review?.mood ? review.mood.replace(/[“”]/g, '') : '香气正在空气中静默舒展...'}</p>
            <span className="poem-quote-mark right">”</span>
          </blockquote>

          {/* 三层金字塔架构解构 */}
          <div className="blotter-pyramid">
            <div className="py-row">
              <span className="py-label"><PerfumeIcon name="sun" size={13} style={{ marginRight: 4 }} /> 前调 TOP</span>
              <span className="py-val">{review?.pyramidDesc?.top || '纯净微光'}</span>
            </div>
            <div className="py-row">
              <span className="py-label"><PerfumeIcon name="heart" size={13} style={{ marginRight: 4 }} /> 中调 HEART</span>
              <span className="py-val">{review?.pyramidDesc?.heart || '深沉主轴'}</span>
            </div>
            <div className="py-row">
              <span className="py-label"><PerfumeIcon name="anchor" size={13} style={{ marginRight: 4 }} /> 后调 BASE</span>
              <span className="py-val">{review?.pyramidDesc?.base || '贴肤定香'}</span>
            </div>
          </div>

          {/* 名香共鸣与判定 */}
          <div className="blotter-verdict">
            <span className="verdict-icon"><PerfumeIcon name="crest" size={16} /></span>
            <span className="verdict-text">{review?.matchText}</span>
          </div>

          {/* 调香师落款手写签名 */}
          <div className="blotter-signature">
            <div className="sig-meta">
              <span className="sig-label">调香师署名 / Nez</span>
              <span className="sig-status">CERTIFIED ATELIER NOSE</span>
            </div>
            <span className="sig-handwritten">Antigravity Nose</span>
          </div>
        </div>

        {/* 底部高亮交互按钮 */}
        <div className="ps-blotter-actions">
          <button
            type="button"
            className="btn btn-outline-warning btn-lg"
            onClick={handleCopy}
          >
            <PerfumeIcon name={copied ? 'check' : 'copy'} size={15} style={{ marginRight: 6 }} />
            {copied ? '已复制香评卡' : '复制香评内容'}
          </button>
          <button
            type="button"
            className="btn btn-warning btn-lg"
            onClick={onClose}
          >
            收起试香纸
          </button>
        </div>
      </div>
    </div>
  );
}
