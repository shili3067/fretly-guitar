// 必修课动画讲解：用 Remotion Player 在网页里实时播放（不导出视频）。
// 声音由播放进度驱动：节奏和吉他示范用练习区同一套采样。
import { createElement as h, createRef } from 'react';
import { createRoot } from 'react-dom/client';
import { Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { Player } from '@remotion/player';
import { FILM_BPM, FILM_FPS, filmLength, sceneAt } from './study-scenes.js';

const KICKER = { hook: '一句话', analogy: '💡 打个比方', explain: '📖 讲明白', listen: '🎧 听一听', why: '🎯 学会能干嘛' };
const fill = { position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column' };

function useEntrance() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 200 }, durationInFrames: 18 });
  return { opacity: enter, transform: `translateY(${interpolate(enter, [0, 1], [36, 0])}px)` };
}

function Timeline({ timeline }) {
  const frame = useCurrentFrame();
  const beat = frame / FILM_FPS * FILM_BPM / 60;
  const position = at => `${at / timeline.beats * 100}%`;
  return h('div', { className: 'film-timeline' },
    Array.from({ length: timeline.beats + 1 }, (_, i) => h('i', { key: i, className: 'film-tick', style: { left: position(i) } })),
    timeline.marks.map((mark, i) => {
      const on = beat >= mark.at && beat < mark.at + Math.max(mark.length, .2);
      return h('b', { key: i, className: `film-mark${mark.sounding ? '' : ' click'}${on ? ' on' : ''}${beat >= mark.at ? ' done' : ''}`, style: { left: position(mark.at) } });
    }),
    h('u', { className: 'film-head', style: { left: position(Math.min(beat, timeline.beats)) } }));
}

function Scene({ scene }) {
  const style = useEntrance();
  return h('div', { className: `film-scene film-${scene.kind}`, style: fill },
    h('div', { style },
      h('p', { className: 'film-kicker' }, KICKER[scene.kind]),
      scene.text ? h('p', { className: 'film-text' }, scene.text) : null,
      scene.fig ? h('div', { className: 'film-fig', dangerouslySetInnerHTML: { __html: scene.fig } }) : null,
      scene.timeline ? h(Timeline, { timeline: scene.timeline }) : null));
}

function Film({ scenes }) {
  return h('div', { className: 'film-root', style: fill },
    scenes.map((scene, i) => h(Sequence, { key: i, from: scene.from, durationInFrames: scene.frames }, h(Scene, { scene }))));
}

export function mountFilm(host, { scenes, onDemo = () => {}, onStopDemo = () => {} }) {
  host.innerHTML = '<div class="film-player"></div><div class="film-bar"><div class="film-chips"></div></div>';
  const ref = createRef();
  const root = createRoot(host.querySelector('.film-player'));
  root.render(h(Player, { ref, component: Film, inputProps: { scenes }, durationInFrames: filmLength(scenes), fps: FILM_FPS,
    compositionWidth: 1280, compositionHeight: 720, controls: true, clickToPlay: true, style: { width: '100%' }, acknowledgeRemotionLicense: true }));

  const chips = host.querySelector('.film-chips');
  chips.replaceChildren(...scenes.map(scene => Object.assign(document.createElement('button'), {
    type: 'button', className: 'film-chip', textContent: scene.label, onclick: () => { entered = -1; ref.current?.seekTo(scene.from); ref.current?.play(); },
  })));

  let entered = -1;
  const silence = () => onStopDemo();
  const enter = index => {
    entered = index;
    const scene = scenes[index];
    if (!scene) return;
    silence();
    if (scene.demo) onDemo(scene.demo, FILM_BPM);
  };
  const markChip = index => [...chips.children].forEach((chip, i) => chip.classList.toggle('on', i === index));
  const onFrame = event => {
    const index = sceneAt(scenes, event.detail.frame);
    markChip(index);
    if (ref.current?.isPlaying() && index !== entered) enter(index);
  };
  const onHalt = () => { entered = -1; silence(); };
  markChip(0);

  let bound = false;
  const bind = () => {
    if (bound || !ref.current) return;
    bound = true;
    ref.current.addEventListener('frameupdate', onFrame);
    ref.current.addEventListener('pause', onHalt);
    ref.current.addEventListener('ended', onHalt);
    ref.current.addEventListener('seeked', () => { entered = -1; });
  };
  const waitForPlayer = setInterval(() => { bind(); if (bound) clearInterval(waitForPlayer); }, 50);

  return {
    pause() { ref.current?.pause(); silence(); },
    destroy() { clearInterval(waitForPlayer); silence(); root.unmount(); },
  };
}
