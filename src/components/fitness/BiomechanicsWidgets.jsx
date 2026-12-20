import React, { useEffect, useState } from 'react';
import { MuscleWikiMap } from './MuscleWikiMap.jsx';
import elbowCurlImg from '../../assets/fitness/elbow-curl-anatomy.jpg';
import spineDiscImg from '../../assets/fitness/spine-disc-anatomy.jpg';
import shoulderHipImg from '../../assets/fitness/shoulder-hip-joints.jpg';
import squatPhasesImg from '../../assets/fitness/squat-phases-anatomy.jpg';
import deadliftPhasesImg from '../../assets/fitness/deadlift-phases-anatomy.jpg';
import benchPressImg from '../../assets/fitness/bench-press-anatomy.jpg';
import pullupRowImg from '../../assets/fitness/pullup-row-anatomy.jpg';
import pecFibersImg from '../../assets/fitness/pec-fibers-anatomy.jpg';
import calfDuelImg from '../../assets/fitness/calf-duel-anatomy.jpg';
import coreCylinderImg from '../../assets/fitness/core-cylinder-anatomy.jpg';
import bodyLeversImg from '../../assets/fitness/body-levers-3-anatomy.jpg';
import jointMovesImg from '../../assets/fitness/joint-movements-6-anatomy.jpg';
import shoulder3HeadsImg from '../../assets/fitness/shoulder-3heads-facepull.jpg';
import tricepsOverheadImg from '../../assets/fitness/triceps-overhead-anatomy.jpg';
import postureImbalanceImg from '../../assets/fitness/posture-imbalance-anatomy.jpg';

/**
 * 通用解剖图谱画框：高精度底图 + 悬浮中文标注 + 动态轨迹矢量叠层
 */
function AnnotatedAnatomyFigure({ src, alt, badges = [], overlaySvg = null }) {
  return (
    <div className="bio-photo-stage">
      <img src={src} alt={alt} className="bio-photo-img" loading="lazy" />
      <svg viewBox="0 0 1600 900" className="bio-photo-svg-overlay" aria-hidden="true">
        <defs>
          <marker id="bioArrowRed" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
            <path d="M0,1 L7,4 L0,7 Z" fill="#EF4444" />
          </marker>
          <marker id="bioArrowAmber" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
            <path d="M0,1 L7,4 L0,7 Z" fill="#F59E0B" />
          </marker>
          <marker id="bioArrowCyan" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
            <path d="M0,1 L7,4 L0,7 Z" fill="#38BDF8" />
          </marker>
          <marker id="bioArrowEmerald" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
            <path d="M0,1 L7,4 L0,7 Z" fill="#22C55E" />
          </marker>
        </defs>
        {overlaySvg}
      </svg>
      {badges.map((b, idx) => (
        <div
          key={idx}
          className={`bio-callout-badge is-${b.tone || 'crimson'}`}
          style={{ left: b.x, top: b.y }}
        >
          <span className="bio-callout-dot" />
          <span>{b.text}</span>
        </div>
      ))}
    </div>
  );
}

/**
 * 交互 1：肘关节弯举与动态力臂模拟器
 * 演示“肌肉只会拉” + “支点与杠杆” + “90° 最吃力外力矩原理”
 */
export function ElbowCurlWidget() {
  const [angle, setAngle] = useState(58);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return undefined;
    let dir = 1;
    const timer = setInterval(() => {
      setAngle(prev => {
        let next = prev + dir * 2.2;
        if (next >= 138) {
          next = 138;
          dir = -1;
        } else if (next <= 12) {
          next = 12;
          dir = 1;
        }
        return Math.round(next);
      });
    }, 30);
    return () => clearInterval(timer);
  }, [playing]);

  // 肘关节坐标 E=(250, 215)，上臂肩点 S=(165, 65)
  const rad = ((90 - angle) * Math.PI) / 180;
  const ex = 250;
  const ey = 215;
  const forearmLen = 152;
  const hx = ex + Math.cos(rad) * forearmLen;
  const hy = ey + Math.sin(rad) * forearmLen;

  // 二头肌起点与止点
  const ox = 172;
  const oy = 74;
  const ix = ex + Math.cos(rad) * 34;
  const iy = ey + Math.sin(rad) * 34;

  // 收缩程度越大，肌腹越短且越鼓
  const shrink = angle / 140;
  const mx = (ox + ix) / 2 + 12 + shrink * 14;
  const my = (oy + iy) / 2 - shrink * 10;
  const bellyWidth = 13 + shrink * 11;

  // 对抗肌三头肌在外后侧，伸展时更活跃
  const triThick = 9 + (1 - shrink) * 7;

  // 外力矩效率：垂直于重力方向 sin(angle) 决定水平力臂比例
  const torquePct = Math.round(Math.abs(Math.sin((angle * Math.PI) / 180)) * 100);
  const tendonForceN = Math.round(98 / Math.max(0.18, 0.22 * Math.sin((angle * Math.PI) / 180) + 0.14));

  return (
    <div className="bio-widget-card">
      <div className="bio-widget-head">
        <div>
          <span className="bio-kicker">INTERACTIVE LEVER LAB · 实时杠杆力学</span>
          <h4>肘关节弯举：肱二头肌如何通过 34 mm 止点拉起前臂</h4>
        </div>
        <div className="bio-widget-controls">
          <button
            type="button"
            className={`bio-play-btn ${playing ? 'is-running' : ''}`}
            onClick={() => setPlaying(p => !p)}
          >
            {playing ? '暂停循环' : '连续弯举'}
          </button>
        </div>
      </div>

      <div className="bio-elbow-grid">
        <AnnotatedAnatomyFigure
          src={elbowCurlImg}
          alt="肘关节弯举解剖图：肱二头肌收缩与肱三头肌舒张"
          badges={[
            { x: '33%', y: '22%', text: '起点：肩胛骨', tone: 'amber' },
            { x: '53%', y: '48%', text: '主动肌：肱二头肌（拉）', tone: 'crimson' },
            { x: '34%', y: '56%', text: angle < 40 ? '对抗肌：肱三头肌（拉直）' : '对抗肌：肱三头肌（放行）', tone: 'cyan' },
            { x: '46%', y: '86%', text: '支点：肘关节（外力臂 ' + torquePct + '%）', tone: 'amber' },
            { x: '63%', y: '67%', text: '止点：桡骨粗隆', tone: 'emerald' },
          ]}
          overlaySvg={
            <>
              {/* 肘支点呼吸脉冲光环 */}
              <circle cx="745" cy="725" r="24" fill="none" stroke="#F59E0B" strokeWidth="4" className="bio-joint-ring" />
              <circle cx="745" cy="725" r="10" fill="#F59E0B" opacity="0.9" />
              {/* 实时角度动态前臂参考线 */}
              <line
                x1="745"
                y1="725"
                x2={745 + Math.cos(rad) * 420}
                y2={725 + Math.sin(rad) * 420}
                stroke="#F59E0B"
                strokeWidth="5"
                strokeLinecap="round"
                opacity="0.72"
              />
              {/* 90度动态前臂运动弧 */}
              <path
                d="M 1180 710 A 440 440 0 0 0 920 340"
                fill="none"
                stroke="#F59E0B"
                strokeWidth="4"
                markerEnd="url(#bioArrowAmber)"
                className="bio-motion-pulse"
                opacity="0.75"
              />
              {/* 肌肉向上牵引流线 */}
              <path
                d="M 815 620 Q 795 450 710 275"
                fill="none"
                stroke="#EF4444"
                strokeWidth="5"
                markerEnd="url(#bioArrowRed)"
                className="bio-motion-pulse"
              />
            </>
          }
        />

        <div className="bio-elbow-panel">
          <div className="bio-slider-row">
            <label htmlFor="elbow-angle-slider">
              肘屈角度 <strong>{angle}°</strong>
            </label>
            <input
              id="elbow-angle-slider"
              type="range"
              min="12"
              max="138"
              value={angle}
              onChange={e => {
                setPlaying(false);
                setAngle(Number(e.target.value));
              }}
            />
          </div>

          <div className="bio-stat-grid">
            <div className="bio-stat-box">
              <span>杠杆外力臂</span>
              <strong>{torquePct}%</strong>
              <small>{angle >= 75 && angle <= 105 ? '前臂接近水平，阻力矩最大' : '重力斜向通过关节，负荷分流'}</small>
            </div>
            <div className="bio-stat-box">
              <span>估算肌腱拉力</span>
              <strong>~{tendonForceN} N</strong>
              <small>因止点紧贴支点，肌肉须付出数倍于哑铃重量的拉力</small>
            </div>
          </div>

          <div className="bio-insight-box">
            <strong>解剖真相：</strong>
            肌肉止点只离肘关节 3~4 cm，而手腕离肘足有 30+ cm。这种<strong>第三类杠杆</strong>牺牲了省力，换来了手指末端 7 倍以上的摆动速度与幅度。
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * 交互 2：人体三大机械杠杆静态高清矢量图
 */
export function LeversWidget() {
  const levers = [
    { badge: '第一类 · 支点居中', title: '平衡型（点头与颈后伸）', desc: '支点（寰枕关节）在重心与颈后肌群之间，像跷跷板一样用很小微调就能托稳 5 kg 头颅。' },
    { badge: '第二类 · 阻力居中', title: '省力型（单脚提踵踮脚）', desc: '支点在前脚掌，体重压在足弓中心，腓肠肌从后跟骨发力上拉，力臂比体重长，可轻松托起全身。' },
    { badge: '第三类 · 动力居中', title: '增速型（深蹲膝伸 / 弯举）', desc: '人体 90% 关节都属此类：止点紧挨支点，虽然很费力，但肌纤维缩短 3 cm 就能让手掌移动 30+ cm。' },
  ];

  return (
    <div className="bio-widget-card">
      <div className="bio-widget-head">
        <div>
          <span className="bio-kicker">THREE LEVERS IN HUMAN BODY · 人体三大机械杠杆</span>
          <h4>第一类保平衡、第二类最省力、第三类换取末端极高速度</h4>
        </div>
      </div>

      <AnnotatedAnatomyFigure
        src={bodyLeversImg}
        alt="人体三大机械杠杆解剖对照：颈椎平衡、提踵踮脚、肘屈弯举"
        badges={[
          { x: '17%', y: '18%', text: '一类：寰枕关节点头平衡', tone: 'cyan' },
          { x: '50%', y: '18%', text: '二类：跖骨支点提踵最省力', tone: 'amber' },
          { x: '83%', y: '18%', text: '三类：肘弯举费力但速度快 7 倍', tone: 'crimson' },
        ]}
        overlaySvg={
          <>
            <circle cx="270" cy="430" r="22" fill="none" stroke="#38BDF8" strokeWidth="4" className="bio-joint-ring" />
            <circle cx="800" cy="760" r="22" fill="none" stroke="#F59E0B" strokeWidth="4" className="bio-joint-ring" />
            <path d="M 830 710 L 830 430" fill="none" stroke="#F59E0B" strokeWidth="4.5" markerEnd="url(#bioArrowAmber)" className="bio-motion-pulse" />
            <circle cx="1290" cy="640" r="22" fill="none" stroke="#EF4444" strokeWidth="4" className="bio-joint-ring" />
            <path d="M 1340 580 Q 1340 430 1280 310" fill="none" stroke="#EF4444" strokeWidth="4.5" markerEnd="url(#bioArrowRed)" className="bio-motion-pulse" />
          </>
        }
      />

      <div className="bio-grid3">
        {levers.map(item => (
          <div key={item.title} className="bio-mini-card">
            <span className="bio-chip">{item.badge}</span>
            <h5>{item.title}</h5>
            <p>{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * 交互 3：脊柱 24 块椎骨分段与椎间盘受力 SVG
 */
export function SpineCurvesWidget() {
  const [posture, setPosture] = useState('neutral'); // 'neutral' | 'flexed'

  return (
    <div className="bio-widget-card">
      <div className="bio-widget-head">
        <div>
          <span className="bio-kicker">SPINE BIOMECHANICS · 脊柱 S 型弹簧与椎间盘</span>
          <h4>为什么弯腰扛重时，压力会直接挤向椎间盘后壁？</h4>
        </div>
        <div className="bio-atlas-seg">
          <button type="button" className={posture === 'neutral' ? 'is-active' : ''} onClick={() => setPosture('neutral')}>
            中立位弹簧
          </button>
          <button type="button" className={posture === 'flexed' ? 'is-active' : ''} onClick={() => setPosture('flexed')}>
            弓腰承重
          </button>
        </div>
      </div>

      <div className="bio-elbow-grid">
        <AnnotatedAnatomyFigure
          src={spineDiscImg}
          alt="脊柱 24 块椎骨 S 型生理曲度与腰椎间盘切面图"
          badges={[
            { x: '26%', y: '18%', text: '颈椎 7 节（灵活托头）', tone: 'cyan' },
            { x: '27%', y: '44%', text: '胸椎 12 节（护胸廓/可旋转）', tone: 'amber' },
            { x: '26%', y: '71%', text: '腰椎 5 节（粗壮抗压主承重）', tone: 'crimson' },
            {
              x: '73%',
              y: '52%',
              text: posture === 'neutral' ? '中立位：髓核居中受力均匀' : '弓腰承重：髓核被挤向后壁！',
              tone: posture === 'neutral' ? 'cyan' : 'crimson',
            },
          ]}
          overlaySvg={
            posture === 'flexed' ? (
              <path d="M 1160 450 L 1380 450" stroke="#EF4444" strokeWidth="6" className="bio-motion-pulse" />
            ) : null
          }
        />

        <div className="bio-insight-box">
          <strong>关键工程学直觉：</strong>
          脊柱的 <strong>S 型四曲线</strong> 是天然弹簧：研究显示带曲线的支柱抗垂直冲击力是直棍的近 10 倍。腰椎只适合前后微动和抗外力锁定，<strong>大幅度扭转应该交给胸椎和髋，而不是狠拧腰椎</strong>。
        </div>
      </div>
    </div>
  );
}

/**
 * 交互 4：肩 vs 髋球窝关节与 2024 RCRSP 现代肩痛模型
 */
export function BallSocketWidget() {
  return (
    <div className="bio-widget-card">
      <div className="bio-widget-head">
        <div>
          <span className="bio-kicker">BALL & SOCKET COMPARISON · 球窝结构对比</span>
          <h4>肩关节（浅茶匙 + 肩袖四肌拉索） vs 髋关节（深髋臼 + 强韧带）</h4>
        </div>
      </div>

      <AnnotatedAnatomyFigure
        src={shoulderHipImg}
        alt="肩关节盂肱球窝与髋关节髋臼解剖对比"
        badges={[
          { x: '25%', y: '18%', text: '肩关节：仅 25% 骨面接触（灵活第一）', tone: 'crimson' },
          { x: '25%', y: '78%', text: '肩袖四肌下拉球心防上移（RCRSP）', tone: 'cyan' },
          { x: '75%', y: '18%', text: '髋关节：深碗包裹（天然扛大重）', tone: 'amber' },
          { x: '75%', y: '78%', text: '强韧带兜底 · 髋卡顿常引发腰代偿', tone: 'emerald' },
        ]}
        overlaySvg={
          <>
            <circle cx="420" cy="450" r="34" fill="none" stroke="#EF4444" strokeWidth="4" className="bio-joint-ring" />
            <path d="M 460 310 Q 410 380 390 430" fill="none" stroke="#38BDF8" strokeWidth="4.5" markerEnd="url(#bioArrowCyan)" className="bio-motion-pulse" />
            <circle cx="1180" cy="450" r="38" fill="none" stroke="#F59E0B" strokeWidth="4" className="bio-joint-ring" />
          </>
        }
      />

      <div className="bio-grid2">
        <div className="bio-mini-card" style={{ borderLeft: '3px solid #EF4444' }}>
          <span className="bio-chip">肩关节 · 高尔夫球座</span>
          <h5>现代肩痛共识（RCRSP）</h5>
          <p>仅约 25% 骨面包裹。现代医学认为多数肩痛源于肩胛上回旋弱与肩袖疲劳导致球头上移摩擦肌腱，而非单纯“骨刺撞击”。</p>
        </div>
        <div className="bio-mini-card" style={{ borderLeft: '3px solid #F59E0B' }}>
          <span className="bio-chip">髋关节 · 深碗锁扣</span>
          <h5>股骨颈角度决定站距</h5>
          <p>髋臼裹住大半个股骨头。找对适合自己髋臼朝向的外八站距，能彻底避免深蹲卡髋折腰（屁股眨眼）。</p>
        </div>
      </div>
    </div>
  );
}

/**
 * 交互 5：肌节微丝滑动学说 & 2024 拉长位肌肥大实验室
 */
export function SarcomereWidget() {
  const [contraction, setContraction] = useState(22); // 0 = 最长拉伸位, 100 = 完全缩短
  const inset = contraction * 0.56;
  const um = (2.65 - contraction * 0.0098).toFixed(2);
  const zoneLabel =
    contraction <= 28
      ? '拉长位高张力区（2024–2025 证据：促纵向肌节串联与强肥大）'
      : contraction <= 72
      ? '最适跨桥重叠区（产力峰值，肌球蛋白横桥抓手最满）'
      : '过度缩短区（细肌丝挤压碰撞，主动不足、绝对力量下降）';

  return (
    <div className="bio-widget-card">
      <div className="bio-widget-head">
        <div>
          <span className="bio-kicker">SARCOMERE LAB · 微观收缩与长肌长度肥大</span>
          <h4>细肌丝没有缩短，是粗肌丝用“划桨手”把它往中间拉</h4>
        </div>
        <span className="bio-metric-pill">肌节长度 {um} µm</span>
      </div>

      <svg viewBox="0 0 560 155" className="bio-svg-stage" role="img" aria-label="肌节粗细肌丝滑动模型">
        {/* 左 Z 线与右 Z 线 */}
        <line x1={38 + inset} y1="22" x2={38 + inset} y2="128" stroke="#F59E0B" strokeWidth="5" strokeLinecap="round" />
        <line x1={522 - inset} y1="22" x2={522 - inset} y2="128" stroke="#F59E0B" strokeWidth="5" strokeLinecap="round" />
        <text x={38 + inset} y="146" textAnchor="middle" fill="#FBBF24" fontSize="10.5">左 Z 线</text>
        <text x={522 - inset} y="146" textAnchor="middle" fill="#FBBF24" fontSize="10.5">右 Z 线</text>

        {/* M 中心线 */}
        <line x1="280" y1="26" x2="280" y2="124" stroke="rgba(255,255,255,0.22)" strokeDasharray="4 4" />
        <text x="280" y="18" textAnchor="middle" fill="#9CA3AF" fontSize="10">M 线中心</text>

        {/* 粗肌丝（肌球蛋白 + 横桥抓手，长度不变） */}
        {[46, 76, 106].map(y => (
          <g key={y}>
            <line x1="170" y1={y} x2="390" y2={y} stroke="#EF4444" strokeWidth="6" strokeLinecap="round" />
            {[188, 214, 240, 320, 346, 372].map(hx => (
              <circle key={hx} cx={hx} cy={y - 6} r="2.2" fill="#FCA5A5" />
            ))}
          </g>
        ))}

        {/* 细肌丝（肌动蛋白，从 Z 线伸向中央，长度同样不变，只是整体向内滑！） */}
        {[34, 61, 91, 118].map(y => (
          <g key={y}>
            <line x1={40 + inset} y1={y} x2={208 + inset} y2={y} stroke="#38BDF8" strokeWidth="3.5" strokeLinecap="round" />
            <line x1={520 - inset} y1={y} x2={352 - inset} y2={y} stroke="#38BDF8" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        ))}
      </svg>

      <div className="bio-slider-row">
        <label htmlFor="sarc-slider">
          滑动状态：<strong>{contraction < 30 ? '离心拉长' : contraction < 72 ? '等长/中程发力' : '顶峰缩短'}</strong>
        </label>
        <input
          id="sarc-slider"
          type="range"
          min="0"
          max="100"
          value={contraction}
          onChange={e => setContraction(Number(e.target.value))}
        />
      </div>
      <div className="bio-insight-box">
        <strong>生理状态：</strong> {zoneLabel}
      </div>
    </div>
  );
}

/**
 * 交互 6：关节的 6 种基础动作与三大解剖平面
 */
export function JointMovesWidget() {
  const moves = [
    { name: '屈 Flexion', plane: '矢状面', desc: '关节夹角变小（如弯举、深蹲蹲底屈髋屈膝）。' },
    { name: '伸 Extension', plane: '矢状面', desc: '关节夹角打开拉直（如硬拉髋伸、臂屈伸）。' },
    { name: '外展 Abduction', plane: '冠状面', desc: '肢体远离身体中线（如哑铃侧平举、髋外展）。' },
    { name: '内收 Adduction', plane: '冠状面', desc: '肢体收向身体中线（如夹胸飞鸟、大腿夹紧）。' },
    { name: '旋转 Rotation', plane: '水平面', desc: '骨头绕自身纵轴拧转（如招财猫肩外旋、转体挥拳）。' },
    { name: '环转 Circumduction', plane: '复合画圆', desc: '屈、外展、伸、内收顺次连成一个圆锥（肩绕环）。' },
  ];

  return (
    <div className="bio-widget-card">
      <div className="bio-widget-head">
        <div>
          <span className="bio-kicker">6 FUNDAMENTAL JOINT MOVES · 关节六大基础动作</span>
          <h4>屈、伸、外展、内收、旋转、环转——全身动作的六字母表</h4>
        </div>
      </div>

      <AnnotatedAnatomyFigure
        src={jointMovesImg}
        alt="关节六大基础动作解剖示意：屈、伸、外展、内收、旋转、环转"
        badges={[
          { x: '18%', y: '14%', text: '1. 屈 Flexion', tone: 'crimson' },
          { x: '50%', y: '14%', text: '2. 伸 Extension', tone: 'cyan' },
          { x: '82%', y: '14%', text: '3. 外展 Abduction', tone: 'amber' },
          { x: '18%', y: '60%', text: '4. 内收 Adduction', tone: 'cyan' },
          { x: '50%', y: '60%', text: '5. 旋转 Rotation', tone: 'crimson' },
          { x: '82%', y: '60%', text: '6. 环转 Circumduction', tone: 'emerald' },
        ]}
        overlaySvg={
          <>
            <path d="M 320 270 A 70 70 0 0 0 280 200" fill="none" stroke="#EF4444" strokeWidth="4" markerEnd="url(#bioArrowRed)" className="bio-motion-pulse" />
            <path d="M 810 210 A 70 70 0 0 1 870 265" fill="none" stroke="#38BDF8" strokeWidth="4" markerEnd="url(#bioArrowCyan)" className="bio-motion-pulse" />
            <path d="M 1340 280 A 90 90 0 0 0 1400 185" fill="none" stroke="#F59E0B" strokeWidth="4" markerEnd="url(#bioArrowAmber)" className="bio-motion-pulse" />
            <path d="M 350 610 A 80 80 0 0 1 285 690" fill="none" stroke="#38BDF8" strokeWidth="4" markerEnd="url(#bioArrowCyan)" className="bio-motion-pulse" />
            <ellipse cx="800" cy="645" rx="68" ry="22" fill="none" stroke="#EF4444" strokeWidth="4" className="bio-motion-pulse" />
            <ellipse cx="1365" cy="640" rx="52" ry="74" fill="none" stroke="#22C55E" strokeWidth="4" className="bio-motion-pulse" />
          </>
        }
      />

      <div className="bio-grid3">
        {moves.map(m => (
          <div key={m.name} className="bio-mini-card">
            <span className="bio-chip">{m.plane}</span>
            <h5>{m.name}</h5>
            <p>{m.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * 交互 7：核心加压圆筒（深层核心四件套）
 */
export function CoreCylinderWidget() {
  const [braced, setBraced] = useState(true);

  return (
    <div className="bio-widget-card">
      <div className="bio-widget-head">
        <div>
          <span className="bio-kicker">INTRA-ABDOMINAL PRESSURE · 360° 液压圆筒</span>
          <h4>核心不是六块腹肌，而是一罐靠气压撑住脊柱的密封易拉罐</h4>
        </div>
        <div className="bio-atlas-seg">
          <button type="button" className={!braced ? 'is-active' : ''} onClick={() => setBraced(false)}>
            只吸胸不加压
          </button>
          <button type="button" className={braced ? 'is-active' : ''} onClick={() => setBraced(true)}>
            360° 腹内压 Brace
          </button>
        </div>
      </div>

      <div className="bio-elbow-grid">
        <AnnotatedAnatomyFigure
          src={coreCylinderImg}
          alt="深层核心四件套：膈肌、腹横肌、多裂肌与盆底肌 360° 腹内压圆筒"
          badges={[
            { x: '52%', y: '24%', text: braced ? '顶盖：膈肌下沉加压 ↓' : '顶盖：浅吸气悬空', tone: 'cyan' },
            { x: '70%', y: '48%', text: '围墙：腹横肌 360° 绷紧', tone: 'crimson' },
            { x: '29%', y: '53%', text: '后柱：多裂肌稳脊柱', tone: 'cyan' },
            { x: '50%', y: '82%', text: '底座：盆底肌向上托起 ↑', tone: 'amber' },
          ]}
          overlaySvg={
            braced ? (
              <g stroke="#38BDF8" strokeWidth="5" opacity="0.85" className="bio-motion-pulse">
                <line x1="800" y1="260" x2="800" y2="620" />
                <line x1="620" y1="450" x2="980" y2="450" />
              </g>
            ) : null
          }
        />

        <div className="bio-insight-box">
          <strong>呼吸支撑的核心秘密：</strong>
          {braced
            ? '吸一口气沉到下腹侧后方（不要耸肩），膈肌像活塞一样下压、腹横肌像腰带全周绷住、盆底肌向上托起，腹腔液压直接替腰椎扛走近 30%–40% 的压缩负荷。'
            : '只挺胸收肚脐会把横膈膜顶在上面、腰椎前后没有气压支撑，遇到大重量深蹲或硬拉时腰肌极易瞬间超负荷僵痛。'}
        </div>
      </div>
    </div>
  );
}

/**
 * 交互 8：四大复合动作动力链拆解器（深蹲 / 硬拉 / 卧推 / 引体划船）
 */
export function LiftsBreakdownWidget({ initialTab = 'squat' }) {
  const [tab, setTab] = useState(initialTab);
  const [depth, setDepth] = useState(88); // 深蹲角度 0-115
  const [deadliftStyle, setDeadliftStyle] = useState('conv'); // conv | sumo
  const [benchGrip, setBenchGrip] = useState('std'); // wide | std | narrow
  const [pullMode, setPullMode] = useState('pullup'); // pullup | row

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  // 深蹲运动学模型
  const hipFlex = Math.round(depth * 0.92);
  const kneeFlex = Math.round(depth * 1.08);
  const ankleDorsi = Math.round(depth * 0.3);
  const squatHipX = 162 - depth * 0.42;
  const squatHipY = 76 + depth * 0.85;
  const squatKneeX = 166 + depth * 0.34;
  const squatKneeY = 148 + depth * 0.14;
  const squatShoulX = squatHipX + (depth < 40 ? 10 : depth * 0.32);
  const squatShoulY = squatHipY - 72 + depth * 0.16;

  return (
    <div className="bio-widget-card">
      <div className="bio-widget-head">
        <div>
          <span className="bio-kicker">KINETIC CHAIN ANALYZER · 动力链实操拆解</span>
          <h4>把健身房四大黄金动作拆成“关节力矩 + 肌肉接力”</h4>
        </div>
        <div className="bio-atlas-seg">
          {[
            ['squat', '深蹲'],
            ['deadlift', '硬拉'],
            ['bench', '卧推'],
            ['pull', '引体与划船'],
          ].map(([k, label]) => (
            <button key={k} type="button" className={tab === k ? 'is-active' : ''} onClick={() => setTab(k)}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'squat' && (
        <div className="bio-elbow-grid">
          <AnnotatedAnatomyFigure
            src={squatPhasesImg}
            alt="深蹲双相发力图解：站姿起始位 vs 蹲底股四头肌与臀大肌高张力位"
            badges={[
              { x: '27%', y: '18%', text: '起始：脊柱中立 · 重心落足中', tone: 'amber' },
              { x: '73%', y: '34%', text: '杠铃垂线垂直穿过足弓', tone: 'cyan' },
              { x: '68%', y: '68%', text: '底端拉满：臀大肌 + 股四头肌', tone: 'crimson' },
            ]}
            overlaySvg={
              <>
                <line x1="1140" y1="290" x2="1140" y2="800" stroke="#38BDF8" strokeWidth="3.5" className="bio-motion-pulse" />
                <path d="M 520 220 Q 820 180 1120 330" fill="none" stroke="#F59E0B" strokeWidth="3.5" className="bio-motion-pulse" />
              </>
            }
          />
          <div className="bio-elbow-panel">
            <div className="bio-slider-row">
              <label htmlFor="squat-depth-slider">模拟下蹲深度：<strong>{depth < 35 ? '站立/浅蹲' : depth < 80 ? '半蹲' : '大腿低于水平全蹲'}</strong></label>
              <input id="squat-depth-slider" type="range" min="0" max="110" value={depth} onChange={e => setDepth(Number(e.target.value))} />
            </div>
            <div className="bio-stat-grid">
              <div className="bio-stat-box"><span>屈髋角度</span><strong>{hipFlex}°</strong><small>臀大肌与大收肌在底端拉满张力</small></div>
              <div className="bio-stat-box"><span>屈膝 / 踝背屈</span><strong>{kneeFlex}° / {ankleDorsi}°</strong><small>膝盖越前移（高杠/前蹲），股四头肌负荷越大</small></div>
            </div>
            <div className="bio-insight-box">
              <strong>生物力学关键：</strong>膝多累还是臀多累，不看绝对重量，看<strong>膝前移距离（胫骨前倾） vs 躯干前倾</strong>谁把杠杆放得更长。
            </div>
          </div>
        </div>
      )}

      {tab === 'deadlift' && (
        <div className="bio-elbow-grid">
          <AnnotatedAnatomyFigure
            src={deadliftPhasesImg}
            alt="硬拉双相力学图解：髋铰链起始拉起 vs 直立锁定"
            badges={[
              { x: '27%', y: '34%', text: '起始：背阔肌锁杠贴腿 + 平背', tone: 'amber' },
              { x: '28%', y: '66%', text: deadliftStyle === 'conv' ? '传统：后链与腘绳肌主导' : '相扑：启动期膝伸翻倍', tone: 'crimson' },
              { x: '73%', y: '48%', text: '过膝后臀大肌弹射锁髋', tone: 'cyan' },
            ]}
            overlaySvg={
              <path d="M 450 650 L 450 380" stroke="#F59E0B" strokeWidth="4.5" className="bio-motion-pulse" />
            }
          />
          <div className="bio-elbow-panel">
            <div className="bio-atlas-seg">
              <button type="button" className={deadliftStyle === 'conv' ? 'is-active' : ''} onClick={() => setDeadliftStyle('conv')}>传统硬拉</button>
              <button type="button" className={deadliftStyle === 'sumo' ? 'is-active' : ''} onClick={() => setDeadliftStyle('sumo')}>相扑宽距硬拉</button>
            </div>
            <div className="bio-insight-box">
              <strong>力传导链条：</strong>地面反作用力 → 脚掌蹬地推离地面（启动前半程靠腿推）→ 杠铃过膝后臀大肌与腘绳肌像弹簧弹射完成髋伸锁死。<strong>背阔肌像铁钩一样把杠铃锁紧贴着胫骨拉起，缩短腰椎力臂</strong>。
            </div>
          </div>
        </div>
      )}

      {tab === 'bench' && (
        <div className="bio-elbow-grid">
          <AnnotatedAnatomyFigure
            src={benchPressImg}
            alt="卧推三维解剖图：胸大肌、三角肌前束、肱三头肌接力"
            badges={[
              { x: '48%', y: '32%', text: '老板：胸大肌（水平内收）', tone: 'crimson' },
              { x: '37%', y: '39%', text: '副手：三角肌前束', tone: 'amber' },
              { x: '38%', y: '56%', text: '收尾：肱三头肌（锁肘）', tone: 'cyan' },
              { x: '52%', y: '82%', text: benchGrip === 'wide' ? '宽握：肩内收力臂最大' : benchGrip === 'std' ? '中握：手肘内收 45–75°' : '窄握：三头做功翻倍', tone: 'emerald' },
            ]}
            overlaySvg={
              <>
                <path d="M 650 380 L 650 210" fill="none" stroke="#EF4444" strokeWidth="5" markerEnd="url(#bioArrowRed)" className="bio-motion-pulse" />
                <path d="M 960 360 L 960 190" fill="none" stroke="#EF4444" strokeWidth="5" markerEnd="url(#bioArrowRed)" className="bio-motion-pulse" />
                <circle cx="590" cy="400" r="24" fill="none" stroke="#F59E0B" strokeWidth="4" className="bio-joint-ring" />
              </>
            }
          />
          <div className="bio-elbow-panel">
            <div className="bio-atlas-seg">
              <button type="button" className={benchGrip === 'wide' ? 'is-active' : ''} onClick={() => setBenchGrip('wide')}>宽握</button>
              <button type="button" className={benchGrip === 'std' ? 'is-active' : ''} onClick={() => setBenchGrip('std')}>标准握</button>
              <button type="button" className={benchGrip === 'narrow' ? 'is-active' : ''} onClick={() => setBenchGrip('narrow')}>窄握</button>
            </div>
            <div className="bio-insight-box">
              <strong>阶段接力：</strong>贴胸离底端（0–1/3）靠拉长位的<strong>胸大肌</strong>；中段粘滞点由<strong>三角肌前束</strong>与胸接棒；最后锁定（后 1/3）由<strong>肱三头肌</strong>把肘关节拉直。
            </div>
          </div>
        </div>
      )}

      {tab === 'pull' && (
        <div className="bio-elbow-grid">
          <AnnotatedAnatomyFigure
            src={pullupRowImg}
            alt="引体向上与杠铃划船背部肌群解剖对比图"
            badges={[
              { x: '27%', y: '36%', text: '垂直拉（引体）：背阔肌打造宽度', tone: 'crimson' },
              { x: '72%', y: '36%', text: '水平拉（划船）：菱形肌/中斜方厚度', tone: 'amber' },
              { x: '50%', y: '84%', text: pullMode === 'pullup' ? '起手先沉肩 · 肘往胯部夹' : '顶峰夹紧肩胛 · 脊柱保持锁桥', tone: 'cyan' },
            ]}
            overlaySvg={
              <>
                <path d="M 430 480 L 430 220" fill="none" stroke="#EF4444" strokeWidth="5" markerEnd="url(#bioArrowRed)" className="bio-motion-pulse" />
                <path d="M 1180 520 L 1180 300" fill="none" stroke="#F59E0B" strokeWidth="5" markerEnd="url(#bioArrowAmber)" className="bio-motion-pulse" />
              </>
            }
          />
          <div className="bio-elbow-panel">
            <div className="bio-atlas-seg">
              <button type="button" className={pullMode === 'pullup' ? 'is-active' : ''} onClick={() => setPullMode('pullup')}>垂直拉（引体）</button>
              <button type="button" className={pullMode === 'row' ? 'is-active' : ''} onClick={() => setPullMode('row')}>水平拉（划船）</button>
            </div>
            <div className="bio-insight-box">
              <strong>别让手臂抢工：</strong>把双手想成没有肌肉的铁钩，先让肩胛骨下沉/后缩启动，然后由<strong>手肘往胯部方向划弧线</strong>。二头肌只是末端辅助传递，不能抢在背阔肌前先耸肩发力。
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * 插图 9：第 5 课 · 肌肉起点/止点与双关节预拉长图解
 */
export function OriginInsertionWidget() {
  return (
    <div className="bio-grid2">
      <div className="bio-mini-card">
        <span className="bio-chip">起点（稳固端）→ 止点（移动端）</span>
        <h5>把止点往起点拽：跨越哪几个关节就管哪几个关节</h5>
        <svg viewBox="0 0 280 155" className="bio-mini-svg">
          <path d="M24,28 Q62,20 80,48 Q64,74 36,68 Z" fill="rgba(233,226,210,0.22)" stroke="#E9E2D2" strokeWidth="1.5" />
          <line x1="68" y1="46" x2="148" y2="112" stroke="#E9E2D2" strokeWidth="11" strokeLinecap="round" />
          <line x1="148" y1="112" x2="244" y2="96" stroke="#E9E2D2" strokeWidth="9" strokeLinecap="round" />
          <path d="M76,42 Q128,46 178,104" fill="none" stroke="#EF4444" strokeWidth="14" strokeLinecap="round" />
          <line x1="170" y1="98" x2="184" y2="108" stroke="#F1EAD8" strokeWidth="4" />
          <circle cx="72" cy="44" r="5.5" fill="#38BDF8" />
          <circle cx="148" cy="112" r="6" fill="#F59E0B" />
          <circle cx="182" cy="106" r="5.5" fill="#22C55E" />
          <text x="64" y="20" fill="#7DD3FC" fontSize="10.5">起点（肩胛骨）</text>
          <text x="148" y="138" textAnchor="middle" fill="#FBBF24" fontSize="10.5">支点（肘关节）</text>
          <text x="192" y="132" fill="#4ADE80" fontSize="10.5">止点（桡骨）</text>
        </svg>
        <p>收缩时整块肌腹缩短，白色肌腱把远端止点骨头拽向近端起点；闭链（如引体）时双手固定，反过来把身体拽上去。</p>
      </div>

      <div className="bio-mini-card">
        <span className="bio-chip">双关节预拉长（过顶臂屈伸）</span>
        <h5>把大臂举高拉长长头：比手臂垂在体侧更饱满张力</h5>
        <svg viewBox="0 0 280 155" className="bio-mini-svg">
          <line x1="88" y1="138" x2="88" y2="48" stroke="#E9E2D2" strokeWidth="11" strokeLinecap="round" />
          <line x1="88" y1="48" x2="146" y2="76" stroke="#E9E2D2" strokeWidth="9" strokeLinecap="round" />
          <path d="M74,132 Q62,82 82,46" fill="none" stroke="#EF4444" strokeWidth="11" strokeLinecap="round" />
          <circle cx="88" cy="134" r="6" fill="#F59E0B" />
          <circle cx="88" cy="48" r="6" fill="#F59E0B" />
          <text x="164" y="54" fill="#FCA5A5" fontSize="11" fontWeight="700">长头跨越肩 + 肘双关节</text>
          <text x="164" y="74" fill="#9CA3AF" fontSize="10.5">大臂举高让肩端充分拉长</text>
          <text x="164" y="94" fill="#7DD3FC" fontSize="10.5">触发长肌长度机械张力↑</text>
        </svg>
        <p>2023–2025 多项实验证实，过顶臂屈伸与坐姿腿弯举通过近端预拉长，可带来更显著的长头/腘绳肌肥大。</p>
      </div>
    </div>
  );
}

/**
 * 插图 10：第 7 课 · 主动肌/对抗肌/协同肌/稳定肌 四角色协同图
 */
export function MuscleTeamWidget() {
  const roles = [
    { tag: '主力拉手', title: '主动肌 Agonist', color: '#EF4444', desc: '产生主要动作力矩（如弯举时的肱二头肌与肱肌）。' },
    { tag: '礼让放行', title: '对抗肌 Antagonist', color: '#38BDF8', desc: '通过脊髓“交互抑制”同步放松拉长，避免互相扯后腿。' },
    { tag: '同盟帮手', title: '协同肌 Synergist', color: '#F59E0B', desc: '辅助产力并修正方向（如肱桡肌防前臂打晃）。' },
    { tag: '锁死底座', title: '稳定肌 Stabilizer', color: '#22C55E', desc: '等长锁稳近端关节（如肩袖拉住肱骨头不前飘）。' },
  ];
  return (
    <div className="bio-widget-card">
      <div className="bio-widget-head">
        <div>
          <span className="bio-kicker">NEURAL COORDINATION · 一块肌肉从不单干</span>
          <h4>大脑发出的是一份“交响乐总谱”：四类肌肉角色同步配合</h4>
        </div>
      </div>
      <div className="bio-grid2">
        {roles.map(r => (
          <div key={r.title} className="bio-mini-card" style={{ borderLeft: `3px solid ${r.color}` }}>
            <span className="bio-chip" style={{ color: r.color, background: 'rgba(255,255,255,0.06)' }}>{r.tag}</span>
            <h5>{r.title}</h5>
            <p>{r.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * 插图 11：第 8 课 · I型慢肌 vs II型快肌与 Henneman 尺寸法则阶梯
 */
export function FiberTypesWidget() {
  return (
    <div className="bio-widget-card">
      <div className="bio-widget-head">
        <div>
          <span className="bio-kicker">MOTOR UNIT RECRUITMENT · Henneman 尺寸法则</span>
          <h4>省油混动慢肌 vs V8 暴躁快肌：负荷或接近力竭才唤醒顶层快肌</h4>
        </div>
      </div>
      <svg viewBox="0 0 640 160" className="bio-svg-stage">
        <rect x="24" y="102" width="176" height="40" rx="8" fill="rgba(239,68,68,0.22)" stroke="#EF4444" strokeWidth="1.5" />
        <text x="112" y="120" textAnchor="middle" fill="#FCA5A5" fontSize="11.5" fontWeight="700">I 型慢肌（最先唤醒）</text>
        <text x="112" y="135" textAnchor="middle" fill="#CBD5E1" fontSize="10">线粒体密 · 耐力稳 · 站姿/长跑</text>

        <rect x="228" y="62" width="184" height="80" rx="8" fill="rgba(245,158,11,0.2)" stroke="#F59E0B" strokeWidth="1.5" />
        <text x="320" y="92" textAnchor="middle" fill="#FBBF24" fontSize="11.5" fontWeight="700">IIa 型混合快肌（中等负荷接力）</text>
        <text x="320" y="112" textAnchor="middle" fill="#CBD5E1" fontSize="10">力量与耐力兼备 · 增肌主力区间</text>

        <rect x="440" y="20" width="176" height="122" rx="8" fill="rgba(56,189,248,0.2)" stroke="#38BDF8" strokeWidth="1.5" />
        <text x="528" y="64" textAnchor="middle" fill="#7DD3FC" fontSize="11.5" fontWeight="700">IIx 纯爆发快肌</text>
        <text x="528" y="84" textAnchor="middle" fill="#CBD5E1" fontSize="10">大重量 / 爆发冲刺 /</text>
        <text x="528" y="100" textAnchor="middle" fill="#CBD5E1" fontSize="10">中轻重量做到接近力竭唤醒</text>
      </svg>
    </div>
  );
}

/**
 * 插图 12：第 17 课 · 前后张力“帐篷拉绳失衡”
 */
export function ImbalanceTentWidget() {
  return (
    <div className="bio-widget-card">
      <div className="bio-widget-head">
        <div>
          <span className="bio-kicker">TENSION BALANCE · 前后张力失衡与体态对比</span>
          <h4>前侧越紧（胸小肌/髂腰肌）+ 后侧越懒（下斜方/臀大肌）= 圆肩与骨盆前倾</h4>
        </div>
      </div>
      <AnnotatedAnatomyFigure
        src={postureImbalanceImg}
        alt="中立位体态与上下交叉肌肉失衡对比解剖图"
        badges={[
          { x: '27%', y: '18%', text: '平衡中立位：推拉比 1:1.5', tone: 'emerald' },
          { x: '72%', y: '34%', text: '胸小肌紧缩 → 圆肩内扣', tone: 'crimson' },
          { x: '73%', y: '56%', text: '髂腰肌紧缩 → 骨盆前倾塌腰', tone: 'amber' },
        ]}
        overlaySvg={
          <>
            <line x1="430" y1="110" x2="430" y2="790" stroke="#22C55E" strokeWidth="3" strokeDasharray="8 8" opacity="0.65" />
            <path d="M 1180 280 Q 1080 300 1050 350" fill="none" stroke="#EF4444" strokeWidth="5" markerEnd="url(#bioArrowRed)" className="bio-motion-pulse" />
            <path d="M 1180 480 Q 1100 500 1070 550" fill="none" stroke="#F59E0B" strokeWidth="5" markerEnd="url(#bioArrowAmber)" className="bio-motion-pulse" />
          </>
        }
      />
    </div>
  );
}

/**
 * 插图 13：第 18 课 · 协同肌主导（臀不发力腰代偿）
 */
export function CompensationChainWidget() {
  return (
    <div className="bio-widget-card">
      <div className="bio-widget-head">
        <div>
          <span className="bio-kicker">SYNERGISTIC DOMINANCE · 老板强行赶鸭子上架</span>
          <h4>髂腰肌紧绷抑制臀大肌 → 竖脊肌与腘绳肌被迫加班抽筋</h4>
        </div>
      </div>
      <svg viewBox="0 0 600 155" className="bio-svg-stage">
        <rect x="20" y="42" width="150" height="66" rx="10" fill="rgba(245,158,11,0.16)" stroke="#F59E0B" strokeWidth="1.5" />
        <text x="95" y="68" textAnchor="middle" fill="#FBBF24" fontSize="11.5" fontWeight="700">久坐髂腰肌缩短</text>
        <text x="95" y="88" textAnchor="middle" fill="#CBD5E1" fontSize="10">交互抑制对侧臀肌</text>

        <line x1="174" y1="75" x2="218" y2="75" stroke="#94A3B8" strokeWidth="2.5" />
        <polygon points="212,70 222,75 212,80" fill="#94A3B8" />

        <rect x="225" y="42" width="150" height="66" rx="10" fill="rgba(100,116,139,0.22)" stroke="#64748B" strokeWidth="1.5" />
        <text x="300" y="68" textAnchor="middle" fill="#CBD5E1" fontSize="11.5" fontWeight="700">主力臀大肌断电</text>
        <text x="300" y="88" textAnchor="middle" fill="#94A3B8" fontSize="10">伸髋延迟启动</text>

        <line x1="379" y1="75" x2="423" y2="75" stroke="#EF4444" strokeWidth="2.5" />
        <polygon points="417,70 427,75 417,80" fill="#EF4444" />

        <rect x="430" y="42" width="150" height="66" rx="10" fill="rgba(239,68,68,0.2)" stroke="#EF4444" strokeWidth="1.5" />
        <text x="505" y="68" textAnchor="middle" fill="#FCA5A5" fontSize="11.5" fontWeight="700">腰背与腘绳肌顶锅</text>
        <text x="505" y="88" textAnchor="middle" fill="#FECACA" fontSize="10">臀桥腿抽筋 / 下腰酸</text>
      </svg>
    </div>
  );
}

/**
 * 插图 14：第 19 课 · 相邻关节定律（受害者 vs 真凶）
 */
export function JointByJointWidget() {
  const chain = [
    { joint: '踝关节', need: '灵活（背屈）', role: '真凶常在：脚踝僵硬卡死', color: '#38BDF8' },
    { joint: '膝关节', need: '稳定（对准脚尖）', role: '受害者：被上下拧着酸痛', color: '#EF4444' },
    { joint: '髋关节', need: '灵活（多向球窝）', role: '真凶常在：臀中弱+髋卡', color: '#38BDF8' },
    { joint: '腰椎', need: '稳定（360°加压）', role: '受害者：替髋/胸扛扭伤', color: '#EF4444' },
    { joint: '胸椎', need: '灵活（伸展旋转）', role: '真凶常在：驼背旋不动', color: '#38BDF8' },
    { joint: '肩胛', need: '稳定（控上回旋）', role: '联锁：决定肩袖RCRSP', color: '#22C55E' },
  ];
  return (
    <div className="bio-widget-card">
      <div className="bio-widget-head">
        <div>
          <span className="bio-kicker">JOINT-BY-JOINT APPROACH · 相邻关节规律</span>
          <h4>一个偏“灵活”的关节卡住了，旁边那个偏“稳定”的关节就得替它磨坏</h4>
        </div>
      </div>
      <div className="bio-grid3">
        {chain.map(c => (
          <div key={c.joint} className="bio-mini-card" style={{ borderTop: `3px solid ${c.color}` }}>
            <span className="bio-chip" style={{ color: c.color, background: 'rgba(255,255,255,0.06)' }}>{c.need}</span>
            <h5>{c.joint}</h5>
            <p>{c.role}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * 第二章插图 1：胸大肌锁骨部（上斜 15-30°）vs 胸肋部（平板）与飞鸟阻力线
 */
export function PecFibersWidget() {
  const [angle, setAngle] = useState('incline'); // 'incline' | 'flat' | 'fly'
  return (
    <div className="bio-widget-card">
      <div className="bio-widget-head">
        <div>
          <span className="bio-kicker">PECTORALIS FIBERS · 胸大肌双束与阻力对齐</span>
          <h4>看清锁骨部、胸肋部的纤维方向，就知道为什么要调 15°–30° 上斜</h4>
        </div>
        <div className="bio-atlas-seg">
          <button type="button" className={angle === 'incline' ? 'is-active' : ''} onClick={() => setAngle('incline')}>15°–30° 上斜</button>
          <button type="button" className={angle === 'flat' ? 'is-active' : ''} onClick={() => setAngle('flat')}>平板推</button>
          <button type="button" className={angle === 'fly' ? 'is-active' : ''} onClick={() => setAngle('fly')}>飞鸟/夹胸</button>
        </div>
      </div>

      <div className="bio-elbow-grid">
        <AnnotatedAnatomyFigure
          src={pecFibersImg}
          alt="胸大肌锁骨部上胸与胸肋部纤维方向解剖切面图"
          badges={[
            { x: '48%', y: '30%', text: '锁骨部（上胸）：斜向下外侧拉', tone: 'amber' },
            { x: '50%', y: '58%', text: '胸肋部（中下胸）：横向拉回中线', tone: 'crimson' },
            { x: '28%', y: '48%', text: '止点：肱骨大结节嵴', tone: 'cyan' },
          ]}
          overlaySvg={
            angle === 'incline' ? (
              <path d="M 800 240 L 470 430" stroke="#F59E0B" strokeWidth="5" className="bio-motion-pulse" />
            ) : (
              <path d="M 800 500 L 470 430" stroke="#EF4444" strokeWidth="5" className="bio-motion-pulse" />
            )
          }
        />
        <div className="bio-insight-box">
          {angle === 'incline' && '上胸（锁骨部）纤维从锁骨斜向下连到肱骨，只需要把靠背调起 15°–30° 就能顺着纤维方向直线发力。'}
          {angle === 'flat' && '平板卧推时胸肋部占总输出大头，手肘内收 45°–75° 保肩袖，下放 2–3 秒控制拉伸。'}
          {angle === 'fly' && '飞鸟和夹胸把肱三头肌彻底摘出去：哑铃飞鸟底端最重、顶端归零；龙门架绳索/蝴蝶机则能把顶峰内收也拉满。'}
        </div>
      </div>
    </div>
  );
}

/**
 * 第二章插图 2：小腿双肌对比（直膝腓肠肌 vs 屈膝比目鱼肌）
 */
export function CalfDuelWidget() {
  const [kneeBent, setKneeBent] = useState(false);
  return (
    <div className="bio-widget-card">
      <div className="bio-widget-head">
        <div>
          <span className="bio-kicker">GASTROCNEMIUS VS SOLEUS · 小腿双层发动机</span>
          <h4>为什么站着踮脚练腓肠肌，坐着屈膝 90° 才练得到比目鱼肌？</h4>
        </div>
        <div className="bio-atlas-seg">
          <button type="button" className={!kneeBent ? 'is-active' : ''} onClick={() => setKneeBent(false)}>站姿直膝提踵</button>
          <button type="button" className={kneeBent ? 'is-active' : ''} onClick={() => setKneeBent(true)}>坐姿屈膝 90°</button>
        </div>
      </div>
      <div className="bio-elbow-grid">
        <AnnotatedAnatomyFigure
          src={calfDuelImg}
          alt="直膝站姿提踵（腓肠肌）与屈膝坐姿提踵（比目鱼肌）解剖对比"
          badges={[
            { x: '26%', y: '34%', text: '站姿直膝：腓肠肌主攻（跨膝双头）', tone: !kneeBent ? 'crimson' : 'amber' },
            { x: '74%', y: '56%', text: '坐姿屈膝 90°：比目鱼肌主攻', tone: kneeBent ? 'cyan' : 'amber' },
            { x: '50%', y: '85%', text: '底端停顿 1–2s 卸掉跟腱反弹', tone: 'emerald' },
          ]}
          overlaySvg={
            !kneeBent ? (
              <path d="M 420 680 L 420 340" fill="none" stroke="#EF4444" strokeWidth="5" markerEnd="url(#bioArrowRed)" className="bio-motion-pulse" />
            ) : (
              <>
                <circle cx="1160" cy="400" r="26" fill="none" stroke="#38BDF8" strokeWidth="4" className="bio-joint-ring" />
                <path d="M 1180 710 L 1180 460" fill="none" stroke="#38BDF8" strokeWidth="5" markerEnd="url(#bioArrowCyan)" className="bio-motion-pulse" />
              </>
            )
          }
        />
        <div className="bio-insight-box">
          <strong>实操黄金细节：</strong>不管站姿还是坐姿，脚跟落到台阶最低点时<strong>停顿 1–2 秒消掉跟腱反弹</strong>，再稳稳推起，彻底拒绝弹簧式抖脚。
        </div>
      </div>
    </div>
  );
}

/**
 * 第二章插图 3：三角肌三束（前/中/后束）与肩胛骨平面
 */
export function Shoulder3HeadsWidget() {
  const heads = [
    { badge: '前束 Anterior', title: '推举与卧推主力副手', color: '#EF4444', desc: '负责肩前屈，注意过顶推举把大臂收进 30° 肩胛骨平面，别架死成 180°。' },
    { badge: '中束 Lateral', title: '侧平举打造肩宽衣架', color: '#F59E0B', desc: '沿肩胛平面往两侧远远甩出到齐肩高度，放弃“大拇指朝下倒水”内旋做法。' },
    { badge: '后束 Posterior', title: '面拉与反向飞鸟防圆肩', color: '#38BDF8', desc: '负责水平外展与协助外旋，配合招财猫式面拉把前扣的肩头拉回正位。' },
  ];
  return (
    <div className="bio-widget-card">
      <div className="bio-widget-head">
        <div>
          <span className="bio-kicker">DELTOID 3 HEADS · 三角肌前中后三束与面拉外旋</span>
          <h4>前束常过劳、中束决宽度、后束保体态——三束需要三种完全不同的练法</h4>
        </div>
      </div>

      <AnnotatedAnatomyFigure
        src={shoulder3HeadsImg}
        alt="侧平举沿肩胛平面与绳索面拉外旋肩袖解剖图"
        badges={[
          { x: '27%', y: '22%', text: '侧平举：30° 肩胛平面拒绝倒水', tone: 'amber' },
          { x: '73%', y: '22%', text: '面拉 W 型：后束 + 肩袖双外旋', tone: 'cyan' },
          { x: '73%', y: '78%', text: '下斜方肌稳住肩胛不耸肩', tone: 'crimson' },
        ]}
        overlaySvg={
          <>
            <path d="M 280 470 A 190 190 0 0 1 210 290" fill="none" stroke="#F59E0B" strokeWidth="4.5" markerEnd="url(#bioArrowAmber)" className="bio-motion-pulse" />
            <path d="M 1030 340 Q 1120 260 1200 220" fill="none" stroke="#38BDF8" strokeWidth="4.5" markerEnd="url(#bioArrowCyan)" className="bio-motion-pulse" />
            <path d="M 1340 340 Q 1260 260 1190 220" fill="none" stroke="#38BDF8" strokeWidth="4.5" markerEnd="url(#bioArrowCyan)" className="bio-motion-pulse" />
          </>
        }
      />

      <div className="bio-grid3">
        {heads.map(h => (
          <div key={h.title} className="bio-mini-card" style={{ borderTop: `3px solid ${h.color}` }}>
            <span className="bio-chip" style={{ color: h.color, background: 'rgba(255,255,255,0.06)' }}>{h.badge}</span>
            <h5>{h.title}</h5>
            <p>{h.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * 第二章插图 4：肱三头肌长头（过顶预拉长 vs 体侧下压）
 */
export function TricepsLongHeadWidget() {
  return (
    <div className="bio-widget-card">
      <div className="bio-widget-head">
        <div>
          <span className="bio-kicker">TRICEPS LONG HEAD · 2023–2025 过顶拉伸实证</span>
          <h4>长头起于肩胛骨：只有大臂高举过顶，才能把它真正拉满张力</h4>
        </div>
      </div>

      <AnnotatedAnatomyFigure
        src={tricepsOverheadImg}
        alt="体侧绳索下压与过顶臂屈伸三头肌长头拉伸对比解剖图"
        badges={[
          { x: '27%', y: '34%', text: '体侧下压：主攻外侧头 + 内侧头', tone: 'cyan' },
          { x: '73%', y: '34%', text: '过顶伸肘：长头被肩端充分预拉长！', tone: 'crimson' },
        ]}
        overlaySvg={
          <>
            <path d="M 430 460 L 430 680" fill="none" stroke="#38BDF8" strokeWidth="4.5" markerEnd="url(#bioArrowCyan)" className="bio-motion-pulse" />
            <path d="M 1180 490 L 1180 220" fill="none" stroke="#EF4444" strokeWidth="5" markerEnd="url(#bioArrowRed)" className="bio-motion-pulse" />
            <circle cx="1180" cy="490" r="24" fill="none" stroke="#EF4444" strokeWidth="4" className="bio-joint-ring" />
          </>
        }
      />

      <div className="bio-grid2">
        <div className="bio-mini-card" style={{ borderLeft: '3px solid #64748B' }}>
          <span className="bio-chip">体侧绳索下压</span>
          <h5>主攻外侧头 + 内侧头（长头在肩端未拉长）</h5>
          <p>手臂夹在身体两侧往下压时，三头外侧头“马蹄线条”与内侧头收得极紧，适合收尾锁肘；但长头起点在肩胛骨，此时近端处于半放松状态。</p>
        </div>
        <div className="bio-mini-card" style={{ borderLeft: '3px solid #EF4444' }}>
          <span className="bio-chip">过顶臂屈伸（2023–2025 实证胜出）</span>
          <h5>把大臂高举过头，直接拉爆长头体积！</h5>
          <p>大臂贴耳高举过顶时，跨越肩关节的肱三头肌长头被充分预拉长，研究测得其全三头及长头肌肉体积增长显著超越站姿体侧下压。</p>
        </div>
      </div>
    </div>
  );
}

/**
 * 第二章第 24 课：全身六大肌群动作拆解速查表
 */
export function Chapter2BreakdownTableWidget() {
  const [filter, setFilter] = useState('all');
  const rows = [
    { group: '胸', move: '15–30° 上斜 / 平板卧推 + 绳索夹胸', main: '胸大肌（锁骨/胸肋）', assist: '三角肌前束、三头、前锯肌', cue: '沉肩夹凳、手肘 45–75°、离心 2–3s' },
    { group: '背', move: '引体/高位下拉 + 杠铃/坐姿划船', main: '背阔肌、菱形肌、中下斜方', assist: '肱二头、肱桡、肩袖', cue: '起手先沉肩、手肘往裤兜拉、顶峰夹肩胛' },
    { group: '腿', move: '深蹲 + 罗马尼亚硬拉 + 提踵', main: '股四头、臀大、腘绳肌、小腿双肌', assist: '大收肌、竖脊肌锁桥', cue: '深蹲稳足弓；RDL 停在臀不再后移；小腿底端停 1s' },
    { group: '肩', move: '肩胛平面推举 + 侧平举 + 面拉', main: '三角肌前/中/后束、肩袖四肌', assist: '前锯肌、下斜方', cue: '摒弃侧平举倒水；面拉带双外旋；热身练招财猫' },
    { group: '手臂', move: '上斜弯举 / 锤式 + 过顶臂屈伸 / 下压', main: '二头、肱肌、肱桡、三头长/外侧头', assist: '前臂屈指肌（农夫行走）', cue: '大臂举高吃三头长头；大臂垂体后吃二头长头' },
    { group: '核心', move: '死虫 + RKC 平板 + 侧平板 + 农夫行走', main: '腹横肌、多裂肌、膈肌、腹斜肌', assist: '腹直肌、臀中肌', cue: '360° 吸气撑开侧后腰再锁紧；做卷腹别掰脖子' },
  ];
  const visible = filter === 'all' ? rows : rows.filter(r => r.group === filter);

  return (
    <div className="bio-widget-card">
      <div className="bio-widget-head">
        <div>
          <span className="bio-kicker">MASTER BREAKDOWN · 全身六大肌群动作拆解总表</span>
          <h4>点击部位筛选，3 秒核对主力肌、协同肌与关键纠错指令</h4>
        </div>
        <div className="bio-atlas-seg">
          {['all', '胸', '背', '腿', '肩', '手臂', '核心'].map(k => (
            <button key={k} type="button" className={filter === k ? 'is-active' : ''} onClick={() => setFilter(k)}>
              {k === 'all' ? '全部' : k}
            </button>
          ))}
        </div>
      </div>

      <div className="ch2-table-wrap">
        <table className="ch2-breakdown-table">
          <thead>
            <tr>
              <th>肌群</th>
              <th>黄金代表动作</th>
              <th>老板（主力肌）</th>
              <th>副手/稳定肌</th>
              <th>一句话防翻车口诀</th>
            </tr>
          </thead>
          <tbody>
            {visible.map(r => (
              <tr key={r.group}>
                <td><span className="bio-chip">{r.group}</span></td>
                <td><strong>{r.move}</strong></td>
                <td>{r.main}</td>
                <td>{r.assist}</td>
                <td className="ch2-cue-cell">{r.cue}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/**
 * 统一的课内交互组件宿主：根据课程绑定的 widget 字段自动渲染高精矢量实验室
 */
export function BiomechanicsWidgetHost({ widget, selectedMuscleId, onSelectMuscle }) {
  if (!widget) return null;
  switch (widget) {
    case 'elbow':
      return <ElbowCurlWidget />;
    case 'levers':
      return <LeversWidget />;
    case 'spine':
      return <SpineCurvesWidget />;
    case 'ballSocket':
      return <BallSocketWidget />;
    case 'originInsertion':
      return <OriginInsertionWidget />;
    case 'sarcomere':
      return <SarcomereWidget />;
    case 'muscleTeam':
      return <MuscleTeamWidget />;
    case 'fiberTypes':
      return <FiberTypesWidget />;
    case 'moves':
      return <JointMovesWidget />;
    case 'coreCylinder':
      return <CoreCylinderWidget />;
    case 'squat':
      return <LiftsBreakdownWidget initialTab="squat" />;
    case 'deadlift':
      return <LiftsBreakdownWidget initialTab="deadlift" />;
    case 'bench':
      return <LiftsBreakdownWidget initialTab="bench" />;
    case 'pull':
      return <LiftsBreakdownWidget initialTab="pull" />;
    case 'imbalance':
      return <ImbalanceTentWidget />;
    case 'compensation':
      return <CompensationChainWidget />;
    case 'jointByJoint':
      return <JointByJointWidget />;
    case 'pecFibers':
      return <PecFibersWidget />;
    case 'calfDuel':
      return <CalfDuelWidget />;
    case 'shoulder3Heads':
      return <Shoulder3HeadsWidget />;
    case 'tricepsLongHead':
      return <TricepsLongHeadWidget />;
    case 'ch2Table':
      return <Chapter2BreakdownTableWidget />;
    case 'muscleMap':
      return (
        <div className="bio-widget-card">
          <div className="bio-widget-head">
            <div>
              <span className="bio-kicker">FULL BODY ATLAS · 结课实战解剖图</span>
              <h4>点选任何肌群，用“四步法”拆出它的起止点与训练动作</h4>
            </div>
          </div>
          <MuscleWikiMap selectedMuscleId={selectedMuscleId} onSelectMuscle={onSelectMuscle} compact />
        </div>
      );
    default:
      return null;
  }
}
