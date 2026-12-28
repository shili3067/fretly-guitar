import { useState, useMemo, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { TRACK_LABEL } from '../curriculum.js';
import { capoLabel } from '../song-pitch.js';
import { Icon } from './Icon.jsx';
import { difficultyLabels } from '../song-difficulty.js';
import { groupSongs, versionName } from '../song-groups.js';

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

function SongCard({ song, api, version }) {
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
    <article className={`song-card ${open ? 'is-open' : 'is-locked'} ${mastered ? 'is-mastered' : ''}`} data-track={song.track} data-kind={versionName(song)}>
      <div className="song-card-main">
        {/* 顶部标题栏 + 状态微标 */}
        <div className="song-card-header">
          <div className="song-title-wrap">
            <h4 className="song-title">
              {version ? versionName(song) + (song.track === 'finger' && !song.reference ? '指弹' : '') : song.title}
              {song.imported && <span className="imported-badge">导入</span>}
            </h4>
            {!version && <span className="song-artist">{song.artist}</span>}
          </div>

          <div className="song-status-badge">
            {mastered ? (
              <span className="badge badge-mastered"><Icon name="trophy" size={13} /> 已掌握</span>
            ) : open ? (
              <span className="badge badge-playable"><Icon name={song.reference ? 'timer' : 'check'} size={12} /> {song.playable ? '可跟练' : song.links ? '站外谱' : '需本地谱'}</span>
            ) : (
              <span className="badge badge-locked"><Icon name="lock" size={12} /> 未解锁</span>
            )}
          </div>
        </div>

        {/* 难度星星排列标注 */}
        <div className="song-meta-row">
          {!song.reference && <StarRating tier={song.tier} />}
          {song.skill && <span className="song-skill-tag" title={song.skill}>{song.skill}</span>}
        </div>

        {song.difficulty && (
          <div className="song-difficulty" aria-label="难度评分明细"
            title={song.difficulty.estimatedFingering ? '部分指型按音高估算' : undefined}>
            {Object.entries(difficultyLabels).map(([key, label]) => (
              <span key={key}>{label} <strong>{key === 'speed' && !song.difficulty.bpm ? '—' : song.difficulty[key] + '/3'}</strong></span>
            ))}
          </div>
        )}
        {/* 属性标签（类型、调性、速度等） */}
        <div className="song-facts" hidden={song.reference}>
          {facts.map(fact => <span key={fact} className="fact-chip">{fact}</span>)}
        </div>

        {/* 掌握进度条 */}
        <div className="song-progress-box">
          <div className="song-progress-bar" hidden={song.reference}>
            <div className="song-progress-fill" style={{ width: `${progress.percent}%` }} />
          </div>
          <div className="song-progress-meta">
            <span>{progress.label}{!song.reference && ' · ' + progress.percent + '%'}</span>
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
        {song.reference && song.links?.map(([text, url]) => (
          <a key={url} href={url} target="_blank" rel="noopener noreferrer">{text} ↗</a>
        ))}
        <button
          className={`btn btn-sm ${open ? 'btn-warning' : 'btn-outline-secondary'}`}
          disabled={!open}
          onClick={() => onPractice(song)}
        >
          <Icon name={open ? 'play' : 'lock'} size={14} />
          <span>{open ? (song.playable ? '开始跟练' : '去练习') : '尚未解锁'}</span>
        </button>
      </div>
    </article>
  );
}

function SongGroup({ group, api }) {
  const dialog = useRef(null);
  const { title, versions } = group;
  if (versions.length === 1) return <SongCard song={versions[0]} api={api} />;
  const progress = versions.map(api.progressOf);
  const count = versions.filter(api.isMastered).length;
  const minutes = progress.reduce((sum, p) => sum + p.minutes, 0);
  const close = action => value => {
    dialog.current.close();
    action(value);
  };
  return (
    <>
      <button type="button" className="song-card song-group is-open" data-track={versions[0].track}
        aria-haspopup="dialog" onClick={() => dialog.current.showModal()}>
        <span className="song-card-header">
          <span className="song-title-wrap">
            <strong className="song-title">{title}</strong>
            <span className="song-artist">{versions[0].artist}</span>
          </span>
          <span className="group-count">{versions.length} 个版本 ›</span>
        </span>
        <span className="group-versions">
          {versions.map((song, i) => (
            <span key={song.id} className="group-version" data-kind={versionName(song)}>
              <span>{versionName(song)}</span>
              <small>{api.isMastered(song) ? '✓ 已掌握' : song.reference ? (song.links ? '站外谱' : '需本地谱') : api.canPlay(song) ? '★ ' + song.tier : '未解锁'}</small>
              <span className="song-progress-bar"><span className="song-progress-fill" style={{ width: progress[i].percent + '%' }} /></span>
            </span>
          ))}
        </span>
        <span className="song-progress-meta"><span>已掌握 {count} / {versions.length} 个版本</span><span>已练 {minutes} 分钟</span></span>
      </button>
      <dialog ref={dialog} className="record-dialog version-picker" aria-label={title + ' · 选择版本'}>
        <div className="version-heading">
          <strong>{title}</strong>
          <button type="button" className="btn btn-sm btn-outline-light" onClick={() => dialog.current.close()}>返回曲库</button>
        </div>
        <div className="version-list">
          {versions.map(song => <SongCard key={song.id} song={song} version
            api={{ ...api, onLesson:close(api.onLesson), onPractice:close(api.onPractice) }} />)}
        </div>
      </dialog>
    </>
  );
}

function SongLibrary({ songs, api }) {
  const [search, setSearch] = useState('');
  const [track, setTrack] = useState('');
  const [band, setBand] = useState(0);
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'open' | 'locked' | 'mastered'
  const [filtersShown, showFilters] = useState(false);
  const [sortBy, setSortBy] = useState('tierAsc'); // 'tierAsc' | 'tierDesc' | 'progress' | 'time'

  const query = search.trim().toLowerCase();

  const groups = useMemo(() => groupSongs(songs), [songs]);
  const stats = {
    total: groups.length,
    open: groups.filter(g => g.versions.some(s => s.playable && api.canPlay(s))).length,
    external: groups.filter(g => g.versions.some(s => s.reference)).length,
    locked: groups.filter(g => g.versions.some(s => !api.canPlay(s))).length,
    mastered: groups.filter(g => g.versions.some(api.isMastered)).length,
  };

  // 筛选与排序只看命中的版本，打开后仍可横向比较同曲所有编配。
  const sorted = useMemo(() => {
    const result = [];
    for (const group of groups) {
      const matched = group.versions.filter(song => {
        const text = [group.title, song.title, song.artist, song.aliases, song.skill, versionName(song)].join(' ');
        if (query && !text.toLowerCase().includes(query)) return false;
        if (track && song.track !== track) return false;
        if (band) {
          const [, low, high] = BANDS[band - 1];
          if (song.reference || song.tier < low || song.tier > high) return false;
        }
        if (statusFilter === 'open') return song.playable && api.canPlay(song);
        if (statusFilter === 'external') return song.reference;
        if (statusFilter === 'locked') return !api.canPlay(song);
        if (statusFilter === 'mastered') return api.isMastered(song);
        return true;
      });
      if (!matched.length) continue;
      let rank = Math.min(...matched.map(s => s.tier));
      if (sortBy === 'tierDesc') rank = -Math.max(...matched.map(s => s.tier));
      if (matched.every(s => s.reference)) rank = Infinity;
      if (sortBy === 'progress') rank = -Math.max(...matched.map(s => api.progressOf(s).percent));
      if (sortBy === 'time') rank = -matched.reduce((sum,s) => sum + api.progressOf(s).minutes, 0);
      result.push({ ...group, rank, open: matched.some(song => song.playable && api.canPlay(song)) });
    }
    return result.sort((a,b) => a.rank - b.rank);
  }, [groups, query, track, band, statusFilter, sortBy, api]);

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
              placeholder="搜索歌名、歌手或技巧"
              aria-label="搜索曲目"
              value={search}
              onChange={event => setSearch(event.target.value)}
            />
            {search && (
              <button type="button" aria-label="清空搜索" className="search-clear-btn" onClick={() => setSearch('')}>×</button>
            )}
          </div>
          <button type="button" className="catalog-toggle btn btn-outline-light" aria-expanded={filtersShown}
            aria-controls="catalogFilters" onClick={() => showFilters(!filtersShown)}>
            {filtersShown ? '收起' : '筛选'}
          </button>
        </div>
        <div className="catalog-filter-rows">
          <FilterGroup
            label="状态"
            options={[
              ['all', '全部', stats.total],
              ['open', '可跟练', stats.open],
              ['external', '看谱计时', stats.external],
              ['locked', '未解锁', stats.locked],
              ['mastered', '已掌握', stats.mastered],
            ]}
            selected={statusFilter}
            onChoose={next => { setStatusFilter(next); if (next === 'external') { setBand(0); if (sortBy === 'tierDesc') setSortBy('tierAsc'); } }}
          />

          <div id="catalogFilters" className={`catalog-details${filtersShown ? ' expanded' : ''}`}>
            <FilterGroup label="类型" options={[['', '全部'], ...Object.entries(TRACK_LABEL)]} selected={track} onChoose={setTrack} />
            {statusFilter !== 'external' &&
              <FilterGroup label="难度" options={[[0, '全部'], ...BANDS.map(([name], i) => [i + 1, name])]} selected={band} onChoose={setBand} />}
            <FilterGroup label="排序" selected={sortBy} onChoose={setSortBy} options={statusFilter === 'external'
              ? [['tierAsc', '默认'], ['progress', '掌握度'], ['time', '练习时长']]
              : [['tierAsc', '从易到难'], ['tierDesc', '从难到易'], ['progress', '掌握度'], ['time', '练习时长']]} />
          </div>
        </div>

        {/* 结果汇总与重置链接 */}
        <div className="catalog-status-bar">
          <span className="catalog-count-note">
            找到 <strong>{sorted.length}</strong> 首曲目
            {statusFilter === 'all' && <>（其中 <strong className="text-success">{sorted.filter(g => g.open).length}</strong> 首可跟练）</>}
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
        {sorted.map(group => (
          <SongGroup key={group.id} group={group} api={api} />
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
