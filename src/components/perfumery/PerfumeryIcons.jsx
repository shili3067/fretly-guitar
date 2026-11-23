/**
 * 高级定制沙龙矢量图标集（纯 SVG 矢量绘制，彻底告别 AI 质感 Emoji）
 * 遵循 24×24 视口、统一 1.75px 描边与精致的极简高定几何线条
 */
export const PERFUME_ICONS = {
  // 烧杯 / 调香台
  flask: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 2v5.5L5.2 16.8A3 3 0 0 0 7.8 21h8.4a3 3 0 0 0 2.6-4.2L14 7.5V2" />
      <line x1="8.5" y1="2" x2="15.5" y2="2" />
      <path d="M7 15.5h10" strokeDasharray="2 2" />
      <circle cx="10" cy="18" r="0.8" fill="currentColor" stroke="none" />
      <circle cx="13" cy="16.5" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  ),

  // 卷轴 / 编年史
  scroll: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 21h12a2 2 0 0 0 2-2v-2H10v2a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v12a4 4 0 0 0 4 4z" />
      <path d="M19 17V5a2 2 0 0 0-2-2H4" />
      <line x1="10" y1="7" x2="15" y2="7" />
      <line x1="10" y1="11" x2="16" y2="11" />
    </svg>
  ),

  // 学士帽 / 系统课
  graduation: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
      <path d="M6 12v5c0 2.5 2.7 4.5 6 4.5s6-2 6-4.5v-5" />
    </svg>
  ),

  // 靶心 / 命题挑战
  target: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  ),

  // 放大镜 / 反编译
  search: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="7.5" />
      <path d="m21 21-4.35-4.35" />
      <circle cx="11" cy="11" r="3" strokeDasharray="1.5 1.5" />
    </svg>
  ),

  // 典籍 / 配方库
  book: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      <line x1="8" y1="6" x2="16" y2="6" />
      <line x1="8" y1="10" x2="13" y2="10" />
    </svg>
  ),

  // 勋章 / 成就
  award: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="9" r="6" />
      <path d="M15.5 14.5 18 22l-6-3.5L6 22l2.5-7.5" />
      <circle cx="12" cy="9" r="2.5" fill="currentColor" stroke="none" />
    </svg>
  ),

  // 喷雾 / 试香纸雾化仪式
  spray: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="7" y="10" width="10" height="11" rx="2.5" />
      <path d="M9 10V7a3 3 0 0 1 6 0v3" />
      <path d="M12 4V2M15 3l1.5-1.5M9 3 7.5 1.5" />
      <circle cx="12" cy="15" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  ),

  // 保存配方
  save: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
      <polyline points="17 21 17 13 7 13 7 21" />
      <polyline points="7 3 7 8 15 8" />
    </svg>
  ),

  // 玻璃搅拌棒 / 正在搅拌
  stir: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 3 5 17" />
      <path d="m17 19-3 3-5-5 3-3" />
      <circle cx="20" cy="4" r="1.5" fill="currentColor" />
    </svg>
  ),

  // 复制 / 剪贴板
  copy: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="9" width="12" height="12" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  ),

  // 费曼类比 / 灵感启发
  lightbulb: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 18h6M10 22h4" />
      <path d="M12 2a7 7 0 0 0-4.5 12.3c.7.7 1.5 2 1.5 3.7h6c0-1.7.8-3 1.5-3.7A7 7 0 0 0 12 2z" />
    </svg>
  ),

  // 对勾 / 已达成
  check: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),

  // 锁 / 未达成
  lock: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
      <circle cx="12" cy="16" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  ),

  // 时钟 / 挥发时长
  clock: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9.5" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  ),

  // 单体滴数
  droplet: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2.7 6.5 10.3a6.8 6.8 0 1 0 11 0L12 2.7z" />
      <circle cx="10.5" cy="13.5" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  ),

  // 前调 (Top Notes) 太阳 / 破局初绽
  sun: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="4.5" />
      <path d="M12 2v2.5M12 19.5V22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M2 12h2.5M19.5 12H22M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" />
    </svg>
  ),

  // 中调 (Heart Notes) 花蕾 / 核心灵魂
  heart: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
    </svg>
  ),

  // 后调 (Base Notes) 船锚 / 贴肤沉稳
  anchor: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="5" r="2.5" />
      <line x1="12" y1="7.5" x2="12" y2="21" />
      <path d="M5 12H2a10 10 0 0 0 20 0h-3" />
    </svg>
  ),

  // 高定法式纹章徽记 (Fleur-de-lis / Crest)
  crest: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2c-.8 2.5-2 4.5-4 5.5 2.5 1.5 3.5 3.5 4 6.5.5-3 1.5-5 4-6.5-2-1-3.2-3-4-5.5z" />
      <path d="M4 11c1.5 2 3.5 2.5 5 1.5-1 2.5-3 3-5 2.5z" />
      <path d="M20 11c-1.5 2-3.5 2.5-5 1.5 1 2.5 3 3 5 2.5z" />
      <path d="M8 17.5h8" />
      <path d="M10 21h4" />
    </svg>
  ),

  // 幼苗 / 调香学徒 (Lv.1)
  seedling: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 21h10M12 21v-7" />
      <path d="M12 14c0-4 3.5-7 7-7 0 4-3.5 7-7 7z" />
      <path d="M12 17c0-3.5-3-6-6-6 0 3.5 3 6 6 6z" />
    </svg>
  ),

  // 殿堂罗马柱 / 驻室调香师 (Lv.3)
  temple: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 7h20L12 2zM4 7v13M8 7v13M12 7v13M16 7v13M20 7v13M2 20h20" />
    </svg>
  ),

  // 皇冠 / 首席大鼻子 (Lv.4)
  crown: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 18h18l1-12-5.5 4L12 4l-4.5 6L2 6z" />
      <circle cx="12" cy="18" r="1" fill="currentColor" stroke="none" />
    </svg>
  ),

  // 分子炼金
  molecule: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <circle cx="6" cy="6" r="2.5" />
      <circle cx="18" cy="6" r="2.5" />
      <circle cx="18" cy="18" r="2.5" />
      <circle cx="6" cy="18" r="2.5" />
      <line x1="8" y1="8" x2="10" y2="10" />
      <line x1="16" y1="8" x2="14" y2="10" />
      <line x1="16" y1="16" x2="14" y2="14" />
      <line x1="8" y1="16" x2="10" y2="14" />
    </svg>
  ),

  // 清晨薄雾 / 破晓
  dawn: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 18a5 5 0 0 0-10 0" />
      <line x1="12" y1="9" x2="12" y2="2" />
      <line x1="4.22" y1="10.22" x2="5.64" y2="11.64" />
      <line x1="1" y1="18" x2="3" y2="18" />
      <line x1="21" y1="18" x2="23" y2="18" />
      <line x1="18.36" y1="11.64" x2="19.78" y2="10.22" />
      <line x1="2" y1="22" x2="22" y2="22" />
    </svg>
  ),

  // 雨后 / 水汽
  rain: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 13a4 4 0 0 0-7.8-1.3A3.5 3.5 0 0 0 4 15a3.5 3.5 0 0 0 3.5 3.5h9a3.5 3.5 0 0 0 0-7c-.2 0-.4 0-.6.1z" />
      <line x1="8" y1="19" x2="7" y2="22" />
      <line x1="12" y1="19" x2="11" y2="22" />
      <line x1="16" y1="19" x2="15" y2="22" />
    </svg>
  ),

  // 咖啡 / 温暖木香
  coffee: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 8h1a4 4 0 0 1 0 8h-1" />
      <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" />
      <line x1="6" y1="1" x2="6" y2="4" />
      <line x1="10" y1="1" x2="10" y2="4" />
      <line x1="14" y1="1" x2="14" y2="4" />
    </svg>
  ),

  // 松针树木 / 森林
  tree: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 4 10 8 10 3 16 9 16 9 22 15 22 15 16 21 16 16 10 20 10 12 2" />
    </svg>
  ),

  // 闪烁火花
  sparkle: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3z" />
    </svg>
  ),
};

/**
 * 通用香氛矢量图标组件
 */
export function PerfumeIcon({ name, size = 16, className = '', style = {} }) {
  const iconSvg = PERFUME_ICONS[name] ?? PERFUME_ICONS.sparkle;
  return (
    <span
      className={`ps-svg-icon ps-icon-${name} ${className}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
        lineHeight: 1,
        verticalAlign: 'middle',
        flexShrink: 0,
        ...style,
      }}
      aria-hidden="true"
    >
      {iconSvg}
    </span>
  );
}
