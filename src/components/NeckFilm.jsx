// 示范音的指板动画：用 Remotion 逐帧渲染，由示范声音的音频时钟驱动（声音弹到哪，画面就到哪）。
// 没在播放时停在最后一帧，显示这段用到的全部位置。
import { useEffect, useMemo, useRef } from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { Player } from '@remotion/player';
import { neckSteps, noteName } from '../neck-layout.js';
import { soundSteps } from '../study-sync.js';

export const FILM_FPS = 30;
const W = 760;
const H = 250;
const LEFT = 86;
const RIGHT = 736;
const TOP = 46;
const GAP = 23;
const stringY = string => TOP + (string - 1) * GAP;
const BOTTOM = stringY(6);
const TRACK_Y = 222;

function Strings({ struck, frame, fps, spotX }) {
  return Array.from({ length: 6 }, (_, i) => {
    const string = i + 1;
    const y = stringY(string);
    const width = 1.1 + i * .55;
    const hit = struck[string];
    const age = hit ? (frame - hit.frame) / fps : 99;
    const amp = hit && age >= 0 ? 5.5 * Math.exp(-age * 2.4) : 0;
    if (amp < .15) return <line key={string} x1={LEFT - 40} x2={RIGHT} y1={y} y2={y} stroke={i > 2 ? '#c9a063' : '#e9e6dc'} strokeWidth={width} />;
    // 振动只发生在按弦点到琴桥之间
    const from = hit.fret > 0 ? spotX(hit.fret) : LEFT;
    const points = Array.from({ length: 33 }, (_, k) => {
      const u = k / 32;
      return `${from + (RIGHT - from) * u},${y + amp * Math.sin(Math.PI * u) * Math.sin(frame * 2.3 + string)}`;
    }).join(' ');
    return (
      <g key={string}>
        <line x1={LEFT - 40} x2={from} y1={y} y2={y} stroke={i > 2 ? '#c9a063' : '#e9e6dc'} strokeWidth={width} />
        <polyline points={points} fill="none" stroke="#ffd98f" strokeWidth={width + .6} />
      </g>
    );
  });
}

function Scene({ timeline, window: view, beats, bpm, pitched, caption }) {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const perBeat = fps * 60 / bpm;
  const overview = frame >= durationInFrames - 1;
  const beat = frame / perBeat;
  const space = (RIGHT - LEFT) / (view.last - view.base);
  const spotX = fret => (fret === 0 ? LEFT - 22 : LEFT + (fret - view.base - .5) * space);
  const current = overview ? -1 : timeline.reduce((found, step, i) => (step.at * perBeat <= frame ? i : found), -1);
  const struck = {};
  if (!overview) timeline.forEach(step => {
    const at = Math.round(step.at * perBeat);
    if (at <= frame) for (const spot of step.spots) struck[spot.string] = { frame: at, fret: spot.fret };
  });
  const now = timeline[current];
  const title = overview ? caption : !now ? '听——' : !now.spots.length ? '拍子' : [...new Set(now.spots.map(spot => noteName(spot.midi)))].join(' · ');
  const detail = overview || !now?.spots.length ? '' : now.spots.length === 1
    ? `第 ${now.spots[0].string} 弦 · ${now.spots[0].fret ? `${now.spots[0].fret} 品` : '空弦'}` : `${now.spots.length} 根弦一起弹`;

  return (
    <AbsoluteFill style={{ background: '#101112' }}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{ fontFamily: 'system-ui, sans-serif' }}>
        <defs>
          <linearGradient id="nf-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a2e1b" /><stop offset=".5" stopColor="#2f1c10" /><stop offset="1" stopColor="#1e1109" /></linearGradient>
          <linearGradient id="nf-wire" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8d897f" /><stop offset=".45" stopColor="#fbf8ef" /><stop offset="1" stopColor="#77736a" /></linearGradient>
          <radialGradient id="nf-glow"><stop offset="0" stopColor="#ffb347" stopOpacity=".9" /><stop offset="1" stopColor="#ffb347" stopOpacity="0" /></radialGradient>
        </defs>
        <text x={LEFT} y={24} fill="#f1f0ea" fontSize="22" fontWeight="700">{title}</text>
        <text x={RIGHT} y={24} fill="#a6a7a4" fontSize="14" textAnchor="end">{detail}</text>
        {pitched && (
          <>
            <rect x={LEFT} y={TOP - 10} width={RIGHT - LEFT} height={BOTTOM - TOP + 20} rx="3" fill="url(#nf-wood)" />
            {[3, 5, 7, 9, 12].filter(fret => fret > view.base && fret <= view.last).map(fret => (
              <circle key={fret} cx={spotX(fret)} cy={(TOP + BOTTOM) / 2} r="7" fill="#efe6d2" opacity=".5" />
            ))}
            {Array.from({ length: view.last - view.base + 1 }, (_, i) => {
              const fret = view.base + i;
              const x = LEFT + i * space;
              return fret === 0
                ? <rect key={fret} x={x - 7} y={TOP - 12} width="8" height={BOTTOM - TOP + 24} rx="2" fill="#efe6d2" />
                : <rect key={fret} x={x - 2} y={TOP - 10} width="4" height={BOTTOM - TOP + 20} fill="url(#nf-wire)" />;
            })}
            {Array.from({ length: view.last - view.base }, (_, i) => (
              <text key={i} x={spotX(view.base + i + 1)} y={BOTTOM + 30} fill="#a6a7a4" fontSize="12" textAnchor="middle">{view.base + i + 1} 品</text>
            ))}
            {Array.from({ length: 6 }, (_, i) => <text key={i} x={LEFT - 58} y={stringY(i + 1) + 4} fill="#77787a" fontSize="11" textAnchor="middle">{i + 1} 弦</text>)}
            <Strings struck={struck} frame={frame} fps={fps} spotX={spotX} />
            {timeline.flatMap((step, i) => step.spots.map(spot => {
              const at = Math.round(step.at * perBeat);
              if (!overview && frame < at) return null;
              const drop = overview ? 1 : spring({ frame: frame - at, fps, config: { damping: 14, stiffness: 190 } });
              const live = !overview && i === current;
              // 同一个位置后面又弹到：只画最新的那一次
              const later = timeline.some((other, j) => j > i && (overview || other.at * perBeat <= frame) && other.spots.some(o => o.string === spot.string && o.fret === spot.fret));
              if (later) return null;
              const cx = spotX(spot.fret);
              const cy = stringY(spot.string);
              const ring = live ? interpolate(frame - at, [0, 16], [0, 1], { extrapolateRight: 'clamp' }) : 1;
              return (
                <g key={`${i}-${spot.string}`} opacity={live || overview ? 1 : .42}>
                  {live && <circle cx={cx} cy={cy} r={12 + ring * 20} fill="url(#nf-glow)" opacity={1 - ring} />}
                  <circle cx={cx} cy={cy - (1 - drop) * 22} r={11 * Math.min(1, drop + .25)} fill={live ? '#ff7a45' : '#e8b765'} stroke={spot.fret ? '#16130f' : '#fff'} strokeWidth="1.5" />
                  <text x={cx} y={cy - (1 - drop) * 22 + 4.5} fill={live ? '#fff' : '#16130f'} fontSize="12" fontWeight="800" textAnchor="middle">{noteName(spot.midi)}</text>
                </g>
              );
            }))}
          </>
        )}
        {!pitched && timeline.map((step, i) => {
          const at = Math.round(step.at * perBeat);
          const x = LEFT + (RIGHT - LEFT) * (step.at + .5) / beats;
          const pop = !overview && frame >= at ? spring({ frame: frame - at, fps, config: { damping: 9, stiffness: 160 } }) : 0;
          const live = !overview && i === current;
          return <circle key={i} cx={x} cy={112} r={20 + (live ? pop * 14 : 0)} fill={live ? '#ff7a45' : overview || frame >= at ? '#e8b765' : '#2c2e31'} opacity={overview || frame >= at ? 1 : .7} />;
        })}
        <line x1={LEFT} x2={RIGHT} y1={TRACK_Y} y2={TRACK_Y} stroke="#303235" strokeWidth="3" strokeLinecap="round" />
        {Array.from({ length: beats + 1 }, (_, i) => <line key={i} x1={LEFT + (RIGHT - LEFT) * i / beats} x2={LEFT + (RIGHT - LEFT) * i / beats} y1={TRACK_Y - 5} y2={TRACK_Y + 5} stroke="#55585e" strokeWidth="1.5" />)}
        {timeline.map((step, i) => <circle key={i} cx={LEFT + (RIGHT - LEFT) * step.at / beats} cy={TRACK_Y} r="4" fill={overview || step.at * perBeat <= frame ? '#e8b765' : '#55585e'} />)}
        {!overview && <circle cx={LEFT + (RIGHT - LEFT) * Math.min(beat, beats) / beats} cy={TRACK_Y} r="6.5" fill="#fff" />}
      </svg>
    </AbsoluteFill>
  );
}

/** clock: { subscribe(fn) }，fn 收到当前拍（没在播放时是 null） */
export default function NeckFilm({ sound, bpm, clock }) {
  const ref = useRef(null);
  const data = useMemo(() => neckSteps(soundSteps(sound)), [sound]);
  const perBeat = FILM_FPS * 60 / bpm;
  const frames = Math.round(data.beats * perBeat) + 2;
  useEffect(() => {
    const rest = () => ref.current?.seekTo(frames - 1);
    const timer = setTimeout(rest, 0);
    const stop = clock.subscribe(beat => (beat === null ? rest() : ref.current?.seekTo(Math.max(0, Math.min(frames - 2, Math.round(beat * perBeat))))));
    return () => { clearTimeout(timer); stop(); };
  }, [clock, frames, perBeat]);
  const caption = data.pitched ? '这段用到的位置' : '跟着拍子';
  return (
    <div className="deck-film">
      <Player ref={ref} component={Scene} inputProps={{ ...data, bpm, caption }} durationInFrames={frames} fps={FILM_FPS} initialFrame={frames - 1}
        compositionWidth={W} compositionHeight={H} controls={false} clickToPlay={false} doubleClickToFullscreen={false} spaceKeyToPlayOrPause={false}
        style={{ width: '100%' }} acknowledgeRemotionLicense />
    </div>
  );
}
