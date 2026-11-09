import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { TRACK_LABEL } from '../curriculum.js';
import { Icon } from './Icon.jsx';

const BANDS = [['入门', 1, 3], ['进阶', 4, 6], ['高手', 7, 10]];

function Filter({ label, options, selected, onChoose }) {
  return (
    <div className="catalog-filter" role="group" aria-label={label}>
      <span>{label}</span>
      {options.map(([value, title]) => (
        <button key={value} type="button" aria-pressed={value === selected} onClick={() => onChoose(value)}>{title}</button>
      ))}
    </div>
  );
}

function SongPath({ path, studyProgress, courseTitle, onLesson }) {
  const passed = id => Boolean(studyProgress[id]?.passed);
  const done = path.filter(passed).length;
  return (
    <details className="song-path">
      <summary>{done === path.length ? '✓ 需要的课都学完了' : `要学的课 ${done}/${path.length}`}</summary>
      <div className="song-path-list">
        {path.map(id => (
          <button key={id} type="button" className={passed(id) ? 'done' : undefined} onClick={() => onLesson(id)}>
            {passed(id) ? '✓ ' : ''}{courseTitle(id)}
          </button>
        ))}
      </div>
    </details>
  );
}

function SongCard({ song, api }) {
  const { progressOf, pathOf, canPlay, lockText, isMastered, studyProgress, courseTitle, onLesson, onPractice } = api;
  const progress = progressOf(song);
  const path = pathOf(song);
  const open = canPlay(song);
  const facts = [TRACK_LABEL[song.track], song.key && `${song.key} 调`, song.bpm && `♩ ${song.bpm}`, song.capo && `变调夹 ${song.capo} 品`, song.tuning].filter(Boolean);
  return (
    <article className="song-row" data-track={song.track} title={song.skill ?? ''}>
      <div>
        <strong>
          {isMastered(song) && <span className="mastered"><Icon name="trophy" size={14} /></span>}
          {song.title}{' '}
          <span className="tier" aria-label={`难度 ${song.tier} 星，满分 10 星`}>★ {song.tier}</span>
          {song.imported && <span className="imported-badge">导入</span>}
        </strong>
        <small className="catalog-track">{song.artist}</small>
        <div className="song-facts">{facts.map(fact => <span key={fact}>{fact}</span>)}</div>
        <div className="song-progress">
          <progress max={100} value={progress.percent} aria-label={`${song.title}掌握进度`} />
          <small>{progress.label} · {progress.percent}% · 已练 {progress.minutes} 分钟</small>
        </div>
        {path && <SongPath path={path} studyProgress={studyProgress} courseTitle={courseTitle} onLesson={onLesson} />}
        {!open && <small>{lockText(song)}</small>}
      </div>
      <button className="btn btn-sm btn-warning" disabled={!open} onClick={() => onPractice(song)}>
        <Icon name={open ? 'play' : 'lock'} size={open ? 13 : 14} /> {open ? '练习' : '未解锁'}
      </button>
    </article>
  );
}

function SongLibrary({ songs, api }) {
  const [search, setSearch] = useState('');
  const [track, setTrack] = useState('');
  const [band, setBand] = useState(0);
  const query = search.trim().toLowerCase();
  const groups = BANDS.flatMap(([name, low, high], i) => {
    if (band && band !== i + 1) return [];
    const pool = songs
      .filter(song => song.tier >= low && song.tier <= high && (!track || song.track === track) && (!query || `${song.title} ${song.artist}`.toLowerCase().includes(query)))
      .sort((a, b) => a.tier - b.tier);
    return pool.length ? [{ name, low, high, pool }] : [];
  });
  return (
    <>
      <div className="catalog-filters">
        <input type="search" className="catalog-search" placeholder="搜索歌名或歌手" aria-label="搜索曲目" value={search} onChange={event => setSearch(event.target.value)} />
        <Filter label="类型" options={[['', '全部'], ...Object.entries(TRACK_LABEL)]} selected={track} onChoose={setTrack} />
        <Filter label="难度" options={[[0, '全部'], ...BANDS.map(([name], i) => [i + 1, name])]} selected={band} onChoose={setBand} />
      </div>
      {groups.map(({ name, low, high, pool }) => (
        <section key={name} className="library-difficulty">
          <h3>{name}<small>难度 {low}–{high} · {pool.length} 首</small></h3>
          <div className="catalog-grid">{pool.map(song => <SongCard key={song.id} song={song} api={api} />)}</div>
        </section>
      ))}
      {!groups.length && <p className="catalog-empty">没有符合条件的曲目。</p>}
    </>
  );
}

/** 返回 update(props)：每次打开曲库或导入新谱时调用，搜索和筛选条件会保留。 */
export function createSongLibrary(container) {
  const root = createRoot(container);
  return props => root.render(<SongLibrary {...props} />);
}
