import logo from '../../../assets/fretly.svg';
import kiloHourLogo from '../../../assets/kilohour.svg';
import { TempoControl } from '../TempoControl.jsx';

export function AppHeader() {
  return (
    <>
      <header className={window.fretlyDesktop ? 'th-window-toolbar' : undefined}>
        {window.fretlyDesktop ? (
          <div className="th-guitar-desktop-left" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <a className="th-back" href="./" title="返回 1000 小时首页（连按两次 Esc）">
              ← 返回首页 <kbd className="th-kbd">Esc</kbd>
            </a>
            <a href="./" className="th-header-logo-badge" title="1000 小时 · 吉他">
              <img src={kiloHourLogo} alt="1000 小时" width={24} height={24} className="th-header-app-logo" />
            </a>
            <h1 className="th-header-title" style={{ fontSize: 16, margin: 0, fontWeight: 700, color: '#f1eee9' }}>吉他</h1>
          </div>
        ) : (
          <a className="brand" href="./">
            <img src={logo} alt="" width={38} height={38} />Fretly<span>.</span>
          </a>
        )}
        <div id="speedWrap" className="global-tempo"><TempoControl /></div>
        <div className="header-controls">
          <button id="levelChip" className="level-chip" aria-label="我的等级">
            <span id="levelBadge" className="level-badge">
            </span>
            <span className="level-text">
              <strong id="levelTitle">拨弦新手</strong>
              <small id="levelSub">Lv.1</small>
            </span>
          </button>
          <span id="syncStatus" className="sync-status" hidden>
          </span>
          <button id="openSongs" className="btn btn-outline-light">曲库</button>
          <button id="openRecords" className="btn btn-outline-light">记录</button>
          <button id="fullscreen" className="btn btn-outline-light icon-btn" aria-label="全屏" title="全屏 (F)">
          </button>
        </div>
      </header>
    </>
  );
}
