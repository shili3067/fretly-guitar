import React from 'react';

/**
 * 健身与人体解剖学专用矢量 SVG 图标集
 * 统一 24x24 视口、strokeWidth 1.8、法式专业殿堂/运动实验室极简风
 * 100% 纯矢量 SVG，彻底杜绝 Emoji
 */
export function FitnessIcon({ name, size = 18, color = 'currentColor', className = '', style = {} }) {
  const iconProps = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: color,
    strokeWidth: '1.8',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    className: `fit-svg-icon ${className}`,
    style: { display: 'inline-block', verticalAlign: 'middle', flexShrink: 0, ...style },
  };

  switch (name) {
    case 'anatomy': // 人体解剖/身躯
      return (
        <svg {...iconProps}>
          <circle cx="12" cy="5" r="3" />
          <path d="M6 10l6-2 6 2" />
          <path d="M9 13v5l-3 4" />
          <path d="M15 13v5l3 4" />
          <path d="M9 10v3h6v-3" />
        </svg>
      );

    case 'dumbbell': // 哑铃/力量训练
      return (
        <svg {...iconProps}>
          <path d="M6 5v14M18 5v14M2 8v8M22 8v8M6 12h12M4 7h2M4 17h2M18 7h2M18 17h2" />
        </svg>
      );

    case 'push': // 推 (Push Day)
      return (
        <svg {...iconProps}>
          <path d="M5 12h14M12 5l7 7-7 7" />
          <circle cx="5" cy="12" r="2" fill="currentColor" />
        </svg>
      );

    case 'pull': // 拉 (Pull Day)
      return (
        <svg {...iconProps}>
          <path d="M19 12H5M12 19l-7-7 7-7" />
          <circle cx="19" cy="12" r="2" fill="currentColor" />
        </svg>
      );

    case 'legs': // 腿与下肢 (Leg Day)
      return (
        <svg {...iconProps}>
          <path d="M7 3v7l3 11M17 3v7l-3 11" />
          <path d="M6 3h12" />
        </svg>
      );

    case 'stretch': // 拉伸与柔韧性 (Stretch / Mobility)
      return (
        <svg {...iconProps}>
          <path d="M18 20a6 6 0 0 0-12 0" />
          <circle cx="12" cy="7" r="4" />
          <path d="M8 14l4-3 4 3" />
        </svg>
      );

    case 'warmup': // 动态热身
      return (
        <svg {...iconProps}>
          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
        </svg>
      );

    case 'breath': // 呼吸节拍引导
      return (
        <svg {...iconProps}>
          <path d="M4 12h16M7 8h10M9 16h6" />
          <circle cx="12" cy="12" r="9" />
        </svg>
      );

    case 'soundOn': // 声音开启
      return (
        <svg {...iconProps}>
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
        </svg>
      );

    case 'soundOff': // 声音静音
      return (
        <svg {...iconProps}>
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          <line x1="23" y1="9" x2="17" y2="15" />
          <line x1="17" y1="9" x2="23" y2="15" />
        </svg>
      );

    case 'timer': // 计时器/秒数
      return (
        <svg {...iconProps}>
          <circle cx="12" cy="13" r="8" />
          <path d="M12 9v4l3 2M12 2v3M10 2h4" />
        </svg>
      );

    case 'heartbeat': // 心率/内皮一氧化氮/有氧
      return (
        <svg {...iconProps}>
          <path d="M3 12h4l2-6 4 12 3-8 2 2h3" />
        </svg>
      );

    case 'flame': // 能量代谢/热量
      return (
        <svg {...iconProps}>
          <path d="M12 2c1.5 3 4 5 4 9a6 6 0 1 1-12 0c0-3 2-6 4-7 1 2 2 3 4-2z" />
        </svg>
      );

    case 'layers': // 解剖分层
      return (
        <svg {...iconProps}>
          <path d="M12 2L2 7l10 5 10-5-10-5z" />
          <path d="M2 17l10 5 10-5" />
          <path d="M2 12l10 5 10-5" />
        </svg>
      );

    case 'dna': // 神经生理与激素机制
      return (
        <svg {...iconProps}>
          <path d="M4 4c4 4 8 8 8 12M20 4c-4 4-8 8-8 12" />
          <path d="M6 7h12M6 17h12M8 12h8" />
        </svg>
      );

    case 'shield': // 深层核心/盆底底托/脊柱保护
      return (
        <svg {...iconProps}>
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="M12 8v8M9 12h6" />
        </svg>
      );

    case 'zap': // 爆发力/动作刺激
      return (
        <svg {...iconProps}>
          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
        </svg>
      );

    case 'rotate': // 3D 旋转
      return (
        <svg {...iconProps}>
          <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-1.19" />
        </svg>
      );

    case 'zoomIn':
      return (
        <svg {...iconProps}>
          <circle cx="11" cy="11" r="7" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
          <line x1="11" y1="8" x2="11" y2="14" />
          <line x1="8" y1="11" x2="14" y2="11" />
        </svg>
      );

    case 'zoomOut':
      return (
        <svg {...iconProps}>
          <circle cx="11" cy="11" r="7" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
          <line x1="8" y1="11" x2="14" y2="11" />
        </svg>
      );

    case 'play':
      return (
        <svg {...iconProps}>
          <polygon points="6 4 20 12 6 20 6 4" fill="currentColor" stroke="none" />
        </svg>
      );

    case 'pause':
      return (
        <svg {...iconProps}>
          <rect x="6" y="4" width="4" height="16" fill="currentColor" stroke="none" />
          <rect x="14" y="4" width="4" height="16" fill="currentColor" stroke="none" />
        </svg>
      );

    case 'forward':
      return (
        <svg {...iconProps}>
          <polygon points="4 5 14 12 4 19 4 5" />
          <polygon points="12 5 22 12 12 19 12 5" />
        </svg>
      );

    case 'backward':
      return (
        <svg {...iconProps}>
          <polygon points="20 5 10 12 20 19 20 5" />
          <polygon points="12 5 2 12 12 19 12 5" />
        </svg>
      );

    case 'plus':
      return (
        <svg {...iconProps}>
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
      );

    case 'check':
      return (
        <svg {...iconProps}>
          <polyline points="20 6 9 17 4 12" />
        </svg>
      );

    case 'lock':
      return (
        <svg {...iconProps}>
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
      );

    case 'book': // 课程大纲
      return (
        <svg {...iconProps}>
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
          <line x1="9" y1="6" x2="16" y2="6" />
          <line x1="9" y1="10" x2="14" y2="10" />
        </svg>
      );

    case 'save':
      return (
        <svg {...iconProps}>
          <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
          <polyline points="17 21 17 13 7 13 7 21" />
          <polyline points="7 3 7 8 15 8" />
        </svg>
      );

    case 'trash':
      return (
        <svg {...iconProps}>
          <polyline points="3 6 5 6 21 6" />
          <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
          <path d="M10 11v6M14 11v6" />
        </svg>
      );

    case 'award': // 成就勋章
      return (
        <svg {...iconProps}>
          <circle cx="12" cy="8" r="6" />
          <polyline points="8.21 13.89 7 22 12 18 17 22 15.79 13.88" />
        </svg>
      );

    case 'sparkle':
      return (
        <svg {...iconProps}>
          <path d="M12 2l2.4 5.6L20 10l-5.6 2.4L12 18l-2.4-5.6L4 10l5.6-2.4L12 2z" />
        </svg>
      );

    case 'link': // 动力链
      return (
        <svg {...iconProps}>
          <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
          <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
        </svg>
      );

    case 'chart': // 仪表盘/图表
      return (
        <svg {...iconProps}>
          <line x1="18" y1="20" x2="18" y2="10" />
          <line x1="12" y1="20" x2="12" y2="4" />
          <line x1="6" y1="20" x2="6" y2="14" />
          <line x1="2" y1="20" x2="22" y2="20" />
        </svg>
      );

    case 'droplet': // 血液循环/体液
      return (
        <svg {...iconProps}>
          <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
        </svg>
      );

    default:
      return (
        <svg {...iconProps}>
          <circle cx="12" cy="12" r="9" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <circle cx="12" cy="16" r="1" fill="currentColor" />
        </svg>
      );
  }
}
