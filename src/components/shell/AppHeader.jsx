import logo from '../../../assets/fretly.svg';
import { TempoControl } from '../TempoControl.jsx';

export function AppHeader() {
  return (
    <>
      <header>
        <a className="brand" href="./">
          <img src={logo} alt="" width={38} height={38} />Fretly<span>.</span>
        </a>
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
