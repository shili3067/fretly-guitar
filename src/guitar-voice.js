// 把谱面音符变成“吉他上真实的响法”（纯函数）：
// 每个音一直响到同一根弦弹下一个音为止，不同弦的音自然叠在一起。
const OPEN = [64, 59, 55, 50, 45, 40]; // 下标 0 = 1 弦
const MAX_FRET = 15;

/** 给同时弹的音分配弦。frets 是谱上已知的品位（下标同 OPEN），有就直接用。返回 { 音高: 弦 } */
export function assignStrings(notes, frets, position = 0) {
  const result = new Map();
  const used = new Set();
  for (const midi of [...notes].sort((a, b) => b - a)) {
    const known = frets?.findIndex((fret, string) => fret !== null && fret !== undefined && OPEN[string] + fret === midi && !used.has(string)) ?? -1;
    let best = known;
    if (best < 0) {
      let cost = Infinity;
      OPEN.forEach((open, string) => {
        const fret = midi - open;
        if (used.has(string) || fret < 0 || fret > MAX_FRET) return;
        const distance = fret === 0 ? 0 : Math.abs(fret - position);
        if (distance < cost) { cost = distance; best = string; }
      });
    }
    // 超出吉他音域的音（比如根音伴奏的低 C）放到最接近的外侧弦
    if (best < 0) best = midi < 40 ? 5 : 0;
    used.add(best);
    result.set(midi, best);
  }
  return result;
}

function firstAfter(sorted, at) {
  let low = 0;
  let high = sorted.length;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (sorted[middle] > at + 1e-6) high = middle; else low = middle + 1;
  }
  return sorted[low];
}

/**
 * 计算每个音响多久（单位：拍），结果写回 item：
 * ring / choke：不循环时的时长、是否被下一个音掐断；ringLoop / chokeLoop：循环播放时的。
 * 手指按着的音不会永远响：最多到小节线、最多 3 拍（换和弦时手已经离开），除非谱面本身更长。
 */
export function planRing(items, { length, meter = 4 }) {
  const layers = new Map();
  for (const item of items) {
    if (!layers.has(item.layer)) layers.set(item.layer, []);
    layers.get(item.layer).push(item);
  }
  for (const layerItems of layers.values()) {
    const chords = new Map();
    for (const item of layerItems) {
      if (!chords.has(item.at)) chords.set(item.at, []);
      chords.get(item.at).push(item);
    }
    let position = 0;
    for (const at of [...chords.keys()].sort((a, b) => a - b)) {
      const group = chords.get(at);
      const strings = assignStrings(group.map(item => item.midi), group[0].frets, position);
      const fretted = [];
      for (const item of group) {
        item.string = strings.get(item.midi);
        const fret = item.midi - OPEN[item.string];
        if (fret > 0) fretted.push(fret);
      }
      if (fretted.length) position = fretted.reduce((sum, fret) => sum + fret, 0) / fretted.length;
    }
    // 闷音（×）的右手一落，所有弦都停
    const mutes = layerItems.filter(item => item.mute).map(item => item.at);
    const stops = new Map();
    for (const string of OPEN.keys()) {
      const own = layerItems.filter(item => item.string === string).map(item => item.at);
      stops.set(string, [...new Set([...own, ...mutes])].sort((a, b) => a - b));
    }
    for (const item of layerItems) {
      const ats = stops.get(item.string);
      const next = firstAfter(ats, item.at) ?? Infinity;
      const notated = item.at + item.beats;
      const limit = item.letRing ? notated + 8 : Math.max(notated, Math.min(item.at + Math.max(item.beats, 3), Math.ceil(notated / meter - 1e-6) * meter));
      const wrapped = next === Infinity ? ats[0] + length : next;
      item.ring = Math.min(next, limit) - item.at;
      item.choke = next <= limit;
      item.ringLoop = Math.min(wrapped, limit) - item.at;
      item.chokeLoop = wrapped <= limit;
    }
    // 连线音（击弦 / 滑音）不重新拨弦：并进同一根弦上一个音，只改变音高
    const heads = new Map();
    for (const item of [...layerItems].sort((a, b) => a.at - b.at)) {
      const head = heads.get(item.string);
      if (item.legato && head && !head.mute) {
        const end = item.at - head.at;
        (head.slides ??= []).push({ beats: end, midi: item.midi });
        head.ring = end + item.ring;
        head.choke = item.choke;
        head.ringLoop = end + item.ringLoop;
        head.chokeLoop = item.chokeLoop;
        item.skip = true;
      } else heads.set(item.string, item);
    }
  }
  return items;
}
