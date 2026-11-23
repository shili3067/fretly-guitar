import { useEffect, useState } from 'react';
import { icon } from '../../ui/icons.js';
import kiloHourLogo from '../../../assets/kilohour.svg';
import './DesktopPageLayout.css';

/**
 * 桌面端全屏子页面统一布局框架（参考吉他谱页面规范）
 * - 统一单层沉浸式顶栏（集成 macOS 原生交通灯避让与窗口拖拽）
 * - 深度适配全屏模式（F 键快捷键、全屏切换按钮、全屏时自动消除 Mac 交通灯边距占位）
 * - 支持 Esc 退出（按 Esc 提示并在二次确认后返回首页，弹窗优先关闭）
 * - 严格锁定 100dvh 视口高度，禁止整页下滑与双滚动条，内部工作区按需平滑滚动
 */
export function DesktopPageLayout({
  title,
  subtitle,
  brandBadge,
  centerContent,
  headerActions,
  subnav,
  children,
  className = '',
  canScroll = false,
  onBack,
}) {
  const [isFullscreen, setIsFullscreen] = useState(() => Boolean(document.fullscreenElement));

  // 监听原生与 Electron 全屏变化
  useEffect(() => {
    function onFsChange() {
      setIsFullscreen(Boolean(document.fullscreenElement));
    }
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // 全屏切换动作
  async function toggleFullscreen() {
    try {
      if (window.fretlyDesktop?.toggleFullscreen) {
        await window.fretlyDesktop.toggleFullscreen();
        setIsFullscreen(prev => !prev);
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
        setIsFullscreen(false);
      } else {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
      }
    } catch {
      // ignore
    }
  }

  // F 键快捷切换全屏
  useEffect(() => {
    function onKeyDown(event) {
      if (
        event.code === 'KeyF' &&
        !event.repeat &&
        !event.isComposing &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey &&
        !event.target.closest?.('input, textarea, select, [contenteditable]')
      ) {
        event.preventDefault();
        toggleFullscreen();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className={`th-page-layout ${isFullscreen ? 'is-fullscreen' : ''} ${canScroll ? 'th-scrollable-layout' : 'th-locked-layout'} ${className}`}>
      {/* 统一顶栏 */}
      <header className={`th-page-header th-window-toolbar${centerContent ? ' th-page-header-with-nav' : ''}`}>
        <div className="th-page-header-left">
          <a
            className="th-back"
            href="./"
            onClick={e => {
              if (onBack) {
                e.preventDefault();
                onBack();
              }
            }}
            title="返回 1000 小时首页（连按两次 Esc）"
          >
            ← 返回首页 <kbd className="th-kbd">Esc</kbd>
          </a>

          <a href="./" className="th-header-logo-badge" title="1000 小时 · KiloHour 首页">
            <img src={kiloHourLogo} alt="1000 小时" width="26" height="26" className="th-header-app-logo" />
          </a>

          {brandBadge && <div className="th-header-badge">{brandBadge}</div>}

          {title && (
            <div className="th-header-titles">
              <h1 className="th-header-title">{title}</h1>
              {subtitle && <span className="th-header-subtitle">{subtitle}</span>}
            </div>
          )}
        </div>

        {centerContent && <div className="th-page-header-center">{centerContent}</div>}

        <div className="th-page-header-right">
          {headerActions}
          <button
            type="button"
            className="btn btn-outline-light icon-btn th-fullscreen-btn"
            aria-label={isFullscreen ? '退出全屏' : '全屏'}
            title="全屏 (F)"
            onClick={toggleFullscreen}
          >
            <span dangerouslySetInnerHTML={{ __html: icon(isFullscreen ? 'compress' : 'expand', { size: 16 }) }} />
          </button>
        </div>
      </header>

      {/* 可选二级子导航栏（如调香台 7 大模块 Tab） */}
      {subnav && <div className="th-page-subnav">{subnav}</div>}

      {/* 主体视口容器 */}
      <div className="th-page-layout-body">
        {children}
      </div>
    </div>
  );
}
