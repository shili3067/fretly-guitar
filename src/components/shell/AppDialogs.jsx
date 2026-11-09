export function AppDialogs() {
  return (
    <>
      <div id="toasts" className="toasts" aria-live="polite">
      </div>
      <dialog id="alphaTabDialog" className="record-dialog alpha-practice" aria-label="Guitar Pro 跟练">
      </dialog>
      <dialog id="songLibrary" className="record-dialog song-catalog" aria-labelledby="libraryTitle">  <header className="catalog-head">    <div>
            <h2 id="libraryTitle">曲库</h2>
            <p id="catalogSummary">
            </p>
          </div>    <div className="catalog-actions">
            <button id="openAlphaTab" className="btn btn-outline-light">打开 Guitar Pro</button>
            <form method="dialog">
              <button className="btn btn-outline-light">关闭</button>
            </form>
          </div>  </header>  <div id="songList">
        </div>
      </dialog>
      <dialog id="levelDialog" className="record-dialog level-dialog" aria-labelledby="levelDialogTitle">
        <div className="record-head">
          <div>
            <p className="eyebrow" id="levelDialogEyebrow">总等级</p>
            <h2 id="levelDialogTitle">我的等级</h2>
          </div>
          <form method="dialog">
            <button className="btn btn-outline-light">关闭</button>
          </form>
        </div>
        <div id="levelBody">
        </div>
      </dialog>
      <dialog id="changesDialog" className="record-dialog changes-dialog" aria-labelledby="changesTitle">
        <div className="record-head">
          <div>
            <p className="eyebrow">目标 30 · 熟练 60</p>
            <h2 id="changesTitle">一分钟换和弦</h2>
          </div>
          <form method="dialog">
            <button className="btn btn-outline-light" id="changesClose">关闭</button>
          </form>
        </div>
        <div id="changesBody">
        </div>
      </dialog>
      <dialog id="records" className="record-dialog" aria-labelledby="recordTitle">
        <div className="record-head">
          <div>
            <p id="recordLabel" className="eyebrow">练习日历</p>
            <h2 id="recordTitle">个人记录</h2>
          </div>
          <form method="dialog">
            <button className="btn btn-outline-light">关闭</button>
          </form>
        </div>
        <div className="record-stats">
          <div>
            <small>今日练习</small>
            <strong id="recordToday">
            </strong>
          </div>
          <div>
            <small>累计时长</small>
            <strong id="recordTotal">
            </strong>
          </div>
          <div>
            <small>打卡天数</small>
            <strong id="recordDays">
            </strong>
          </div>
        </div>
        <div className="record-goal">
          <span id="goalText">
          </span>
          <div id="dailyRibbon" className="progress ribbon" role="progressbar" aria-label="今日打卡进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
            <div id="dailyFill" className="progress-bar">
            </div>
          </div>
        </div>
        <h3>最近 18 周</h3>
        <div className="calendar-scroll">
          <div className="calendar-wrap">
            <div className="calendar-days" aria-hidden="true">
              <span>一</span>
              <span>
              </span>
              <span>三</span>
              <span>
              </span>
              <span>五</span>
              <span>
              </span>
              <span>日</span>
            </div>
            <div>
              <div id="calendarMonths" className="calendar-months" aria-hidden="true">
              </div>
              <div id="calendar" aria-label="每日练习热力图">
              </div>
            </div>
          </div>
        </div>
        <div className="calendar-footer">
          <span id="dayDetail" aria-live="polite">
          </span>
          <span className="legend">少 <i data-tone="0">
            </i>
            <i data-tone="1">
            </i>
            <i data-tone="2">
            </i>
            <i data-tone="3">
            </i>
            <i data-tone="4">
            </i> 多</span>
        </div>
        <h3 id="breakdownTitle">分项时长</h3>
        <ul id="breakdown">
        </ul>
        <h3>存档</h3>
        <div className="backup">
          <button id="exportData" className="btn btn-sm btn-outline-light">导出备份</button>
          <label className="btn btn-sm btn-outline-light">导入备份<input id="importData" type="file" accept="application/json,.json" hidden />
          </label>
          <small id="backupNote">进度保存在本机浏览器；用 Docker 启动时会自动同步到电脑上的数据库。</small>
        </div>
      </dialog>
    </>
  );
}
