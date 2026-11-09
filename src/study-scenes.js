// 把一节必修课的内容编排成动画场景（纯函数）。每节课自动生成，不用单独制作。
export const FILM_FPS = 30;
export const FILM_BPM = 72;
const SECONDS_PER_CHAR = 0.27; // 按阅读速度给每个场景留时间

const plain = text => String(text ?? '').replace(/<[^>]+>/g, '').trim();
const talkFrames = (text, extra = 0) => Math.round(Math.max(3, plain(text).length * SECONDS_PER_CHAR + 1 + extra) * FILM_FPS);

/** 示范的时间线（单位：拍），hits 是纯节拍声，notes 是吉他音 */
export function demoTimeline(example) {
  if (!example) return null;
  const hits = (example.hits ?? []).map(at => ({ at, length: .25, sounding: false }));
  const notes = (example.notes ?? []).flatMap((pitches, i) => pitches.length
    ? [{ at: example.beats?.[i] ?? i, length: example.lengths?.[i] ?? .85, sounding: true }] : []);
  const marks = [...hits, ...notes].sort((a, b) => a.at - b.at);
  if (!marks.length) return null;
  return { marks, beats: Math.ceil(Math.max(...marks.map(mark => mark.at + mark.length))) };
}

/** figure: (spec) => 插图的 HTML，由调用方传入，这样这里可以脱离浏览器测试 */
export function buildScenes(lesson, example, figure = () => '') {
  const scenes = [
    { kind: 'hook', label: '一句话', text: plain(lesson.hook), frames: talkFrames(lesson.hook) },
    { kind: 'analogy', label: '打个比方', text: plain(lesson.analogy), frames: talkFrames(lesson.analogy) },
  ];
  for (const [i, item] of lesson.explain.entries()) {
    const text = plain(typeof item === 'string' ? item : item.text);
    const fig = typeof item === 'string' ? '' : figure(item.fig);
    scenes.push({ kind: 'explain', label: `要点 ${i + 1}`, text, fig, frames: talkFrames(text, fig ? 1 : 0) });
  }
  const timeline = demoTimeline(example);
  if (timeline) {
    scenes.push({ kind: 'listen', label: '听一听', text: plain(example.example), timeline, demo: example,
      frames: Math.round((timeline.beats * 60 / FILM_BPM + 1) * FILM_FPS) });
  }
  scenes.push({ kind: 'why', label: '学会能干嘛', text: plain(lesson.why), frames: talkFrames(lesson.why) });
  let from = 0;
  for (const scene of scenes) { scene.from = from; from += scene.frames; }
  return scenes;
}

export const filmLength = scenes => scenes.reduce((sum, scene) => sum + scene.frames, 0);
export const sceneAt = (scenes, frame) => scenes.findIndex(scene => frame >= scene.from && frame < scene.from + scene.frames);
