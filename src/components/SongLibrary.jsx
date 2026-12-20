import { StudioSelect } from './StudioSelect.jsx';
import { useState, useMemo } from 'react';
import { createRoot } from 'react-dom/client';
import { TRACK_LABEL } from '../curriculum.js';
import { capoLabel } from '../song-pitch.js';
import { Icon } from './Icon.jsx';

const BANDS = [['1–2 星', 1, 2], ['3–4 星', 3, 4], ['5–6 星', 5, 6], ['7–8 星', 7, 8], ['9–10 星', 9, 10]];

/** 星星排列标注组件（10星制排列） */
function StarRating({ tier, max = 10 }) {
  return (
    <div className="star-rating" aria-label={`难度 ${tier} 星，满分 10 星`} title={`难度：${tier} / ${max}`}>
      <span className="star-track">
        {Array.from({ length: max }, (_, i) => (
          <span key={i} className={`star-point ${i < tier ? 'star-filled' : 'star-empty'}`}>
            ★
          </span>
        ))}
      </span>
      <span className="star-tier-num">{tier}星</span>
    </div>
  );
}

function FilterGroup({ label, options, selected, onChoose }) {
  return (
    <div className="catalog-filter-group" role="group" aria-label={label}>
      <span className="filter-label">{label}</span>
      <div className="filter-options">
        {options.map(([value, title, count]) => (
          <button
            key={value}
            type="button"
            className={`filter-btn ${value === selected ? 'active' : ''}`}
            aria-pressed={value === selected}
            onClick={() => onChoose(value)}
          >
            {title}{typeof count === 'number' ? <small> {count}</small> : ''}
          </button>
        ))}
      </div>
    </div>
  );
}

function SongCard({ song, api }) {
  const { progressOf, pathOf, canPlay, lockText, isMastered, studyProgress, courseTitle, onLesson, onPractice } = api;
  const progress = progressOf(song);
  const path = pathOf(song);
  const open = canPlay(song);
  const mastered = isMastered(song);

  // 待学习的前置课（只有未解锁时需要关心）
  const pendingLessons = (!open && path) ? path.filter(id => !studyProgress[id]?.passed) : [];

  const facts = [
    TRACK_LABEL[song.track],
    song.key && `${song.key} 调`,
    song.bpm && `♩ ${song.bpm}`,
    song.playable && capoLabel(song.capo),
    song.tuning,
  ].filter(Boolean);

  return (
    <article className={`song-card ${open ? 'is-open' : 'is-locked'} ${mastered ? 'is-mastered' : ''}`} data-track={song.track}>
      <div className="song-card-main">
        {/* 顶部标题栏 + 状态微标 */}
        <div className="song-card-header">
          <div className="song-title-wrap">
            <h4 className="song-title">
              {song.title}
              {song.imported && <span className="imported-badge">导入</span>}
            </h4>
            <span className="song-artist">{song.artist}</span>
          </div>

          <div className="song-status-badge">
            {mastered ? (
              <span className="badge badge-mastered"><Icon name="trophy" size={13} /> 已掌握</span>
            ) : open ? (
              <span className="badge badge-playable"><Icon name="check" size={12} /> {song.playable ? '可跟练' : '计时练习'}</span>
            ) : (
              <span className="badge badge-locked"><Icon name="lock" size={12} /> 未解锁</span>
            )}
          </div>
        </div>

        {/* 难度星星排列标注 */}
        <div className="song-meta-row">
          <StarRating tier={song.tier} />
          {song.skill && <span className="song-skill-tag" title={song.skill}>{song.skill}</span>}
        </div>

        {/* 属性标签（类型、调性、速度等） */}
        <div className="song-facts">
          {facts.map(fact => <span key={fact} className="fact-chip">{fact}</span>)}
        </div>

        {/* 掌握进度条 */}
        <div className="song-progress-box">
          <div className="song-progress-bar">
            <div className="song-progress-fill" style={{ width: `${progress.percent}%` }} />
          </div>
          <div className="song-progress-meta">
            <span>{progress.label} · {progress.percent}%</span>
            <span>已练 {progress.minutes} 分钟</span>
          </div>
        </div>

        {/* 仅在未解锁时展示锁定条件与待学前置课，彻底拿掉“需要的课都学完了”等废话 */}
        {!open && (
          <div className="song-lock-box">
            <div className="lock-condition">
              <Icon name="lock" size={13} />
              <span>需满足：{lockText(song)}</span>
            </div>
            {pendingLessons.length > 0 && (
              <div className="pending-lessons">
                <span className="pending-label">待学前置课：</span>
                <div className="pending-list">
                  {pendingLessons.map(id => (
                    <button key={id} type="button" className="pending-btn" onClick={() => onLesson(id)}>
                      {courseTitle(id)} ↗
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 底部操作区 */}
      <div className="song-card-actions">
        <button
          className={`btn btn-sm ${open ? 'btn-warning' : 'btn-outline-secondary'}`}
          disabled={!open}
          onClick={() => onPractice(song)}
        >
          <Icon name={open ? 'play' : 'lock'} size={14} />
          <span>{open ? (song.playable ? '开始跟练' : '开始计时') : '尚未解锁'}</span>
        </button>
      </div>
    </article>
  );
}

function SongLibrary({ songs, api }) {
  const [search, setSearch] = useState('');
  const [track, setTrack] = useState('');
  const [band, setBand] = useState(0);
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'open' | 'locked' | 'mastered'
  const [sortBy, setSortBy] = useState('tierAsc'); // 'tierAsc' | 'tierDesc' | 'progress' | 'time'

  const query = search.trim().toLowerCase();

  // 统计各类数量
  const stats = useMemo(() => {
    let openCount = 0;
    let masteredCount = 0;
    for (const s of songs) {
      if (api.canPlay(s)) openCount++;
      if (api.isMastered(s)) masteredCount++;
    }
    return { total: songs.length, open: openCount, mastered: masteredCount, locked: songs.length - openCount };
  }, [songs, api]);

  // 过滤后的歌曲
  const filtered = useMemo(() => {
    return songs.filter(song => {
      // 关键字搜索
      if (query && !`${song.title} ${song.artist} ${song.skill ?? ''}`.toLowerCase().includes(query)) {
        return false;
      }
      // 类型过滤
      if (track && song.track !== track) {
        return false;
      }
      // 难度段过滤
      if (band) {
        const [, low, high] = BANDS[band - 1];
        if (song.tier < low || song.tier > high) return false;
      }
      // 状态过滤
      const open = api.canPlay(song);
      const mastered = api.isMastered(song);
      if (statusFilter === 'open' && !open) return false;
      if (statusFilter === 'locked' && open) return false;
      if (statusFilter === 'mastered' && !mastered) return false;

      return true;
    });
  }, [songs, query, track, band, statusFilter, api]);

  // 排序
  const sorted = useMemo(() => {
    const list = [...filtered];
    list.sort((a, b) => {
      if (sortBy === 'tierAsc') return a.tier - b.tier;
      if (sortBy === 'tierDesc') return b.tier - a.tier;
      if (sortBy === 'progress') {
        const pa = api.progressOf(a).percent;
        const pb = api.progressOf(b).percent;
        return pb - pa || a.tier - b.tier;
      }
      if (sortBy === 'time') {
        const ma = api.progressOf(a).minutes;
        const mb = api.progressOf(b).minutes;
        return mb - ma || a.tier - b.tier;
      }
      return 0;
    });
    return list;
  }, [filtered, sortBy, api]);

  const hasFilter = query || track || band || statusFilter !== 'all' || sortBy !== 'tierAsc';
  const resetFilters = () => {
    setSearch('');
    setTrack('');
    setBand(0);
    setStatusFilter('all');
    setSortBy('tierAsc');
  };

  return (
    <div className="song-library-container">
      {/* 顶部控制台：搜索 + 状态/类型/难度/排序微型药丸栏 */}
      <div className="catalog-filters">
        <div className="catalog-search-row">
          <div className="catalog-search-wrap">
            <span className="search-icon"><Icon name="search" size={14} /></span>
            <input
              type="search"
              className="catalog-search"
              placeholder="搜索曲目名、歌手或节奏技巧（如：四拍子、卡农）"
              aria-label="搜索曲目"
              value={search}
              onChange={event => setSearch(event.target.value)}
            />
            {search && (
              <button type="button" className="search-clear-btn" onClick={() => setSearch('')}>×</button>
            )}
          </div>
          <div className="catalog-sort-wrap">
            <span className="sort-label">排序</span>
            <StudioSelect label="曲库排序" value={sortBy} onChange={setSortBy}
              options={[['tierAsc', '难度从易到难'], ['tierDesc', '难度从难到易'], ['progress', '掌握度优先'], ['time', '练习时长优先']]} />
          </div>
        </div>

        {/* 快捷过滤 Pills */}
        <div className="catalog-filter-rows">
          <FilterGroup
            label="状态"
            options={[
              ['all', '全部', stats.total],
              ['open', '可跟练', stats.open],
              ['locked', '未解锁', stats.locked],
              ['mastered', '已掌握', stats.mastered],
            ]}
            selected={statusFilter}
            onChoose={setStatusFilter}
          />

          <FilterGroup
            label="类型"
            options={[['', '全部'], ...Object.entries(TRACK_LABEL)]}
            selected={track}
            onChoose={setTrack}
          />

          <FilterGroup
            label="难度"
            options={[[0, '全部'], ...BANDS.map(([name], i) => [i + 1, name])]}
            selected={band}
            onChoose={setBand}
          />
        </div>

        {/* 结果汇总与重置链接 */}
        <div className="catalog-status-bar">
          <span className="catalog-count-note">
            找到 <strong>{sorted.length}</strong> 首曲目
            {statusFilter === 'all' && <>（其中 <strong className="text-success">{stats.open}</strong> 首可直接练习）</>}
          </span>
          {hasFilter && (
            <button type="button" className="catalog-reset-link" onClick={resetFilters}>
              重置所有筛选
            </button>
          )}
        </div>
      </div>

      {/* 曲目网格列表 */}
      <div className="catalog-grid">
        {sorted.map(song => (
          <SongCard key={song.id} song={song} api={api} />
        ))}
      </div>

      {!sorted.length && (
        <div className="catalog-empty">
          <p>没有找到匹配的曲目。</p>
          {hasFilter && (
            <button type="button" className="btn btn-sm btn-outline-warning" onClick={resetFilters}>
              清空搜索与筛选条件
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/** 返回 update(props)：每次打开曲库或导入新谱时调用，搜索和筛选条件会保留。 */
export function createSongLibrary(container) {
  const root = createRoot(container);
  return props => root.render(<SongLibrary {...props} />);
}
