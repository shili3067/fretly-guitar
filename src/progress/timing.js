// 节奏评分（纯函数）：把麦克风起音对齐到应弹的位置，算偏差。
// 单位：拍。ms = 拍 × 60000 / BPM。

/** 一个循环内应弹的位置（拍），去重排序 */
export function expectedBeats(events, length) {
  const set = new Set();
  for (const event of events) {
    if (event.arrow === '·') continue;
    if (!event.notes?.length && event.arrow === undefined) continue;
    set.add(Math.round((event.at % length) * 1000) / 1000);
  }
  return [...set].sort((a, b) => a - b);
}

/** 找最近的应弹位置。返回带符号偏差（拍，正数 = 拖拍） */
export function nearest(beat, expected, length) {
  const pos = ((beat % length) + length) % length;
  let best = null;
  for (const at of expected) {
    for (const candidate of [at - length, at, at + length]) {
      const diff = pos - candidate;
      if (best === null || Math.abs(diff) < Math.abs(best.diff)) best = { at, diff };
    }
  }
  return best;
}

/**
 * 评一个循环。hits: 本循环内起音的位置（拍，已减去循环起点）。
 * 干净 = 每个应弹位置都在容差内被弹到，多余的起音 ≤ 1。
 */
export function scoreCycle(hits, expected, length, bpm, toleranceMs = 60) {
  const msPerBeat = 60_000 / bpm;
  const tolerance = toleranceMs / msPerBeat;
  const matched = new Map();
  let extras = 0;
  for (const hit of hits) {
    const near = nearest(hit, expected, length);
    if (!near || Math.abs(near.diff) > Math.max(tolerance * 2, 0.25)) { extras++; continue; }
    const previous = matched.get(near.at);
    if (previous === undefined || Math.abs(near.diff) < Math.abs(previous)) {
      if (previous !== undefined) extras++;
      matched.set(near.at, near.diff);
    } else extras++;
  }
  const errors = [...matched.values()].map(diff => diff * msPerBeat);
  const inTolerance = errors.filter(error => Math.abs(error) <= toleranceMs).length;
  const meanAbs = errors.length ? errors.reduce((sum, e) => sum + Math.abs(e), 0) / errors.length : null;
  const bias = errors.length ? errors.reduce((sum, e) => sum + e, 0) / errors.length : null;
  return {
    expected: expected.length, matched: matched.size, inTolerance, extras, meanAbs, bias,
    clean: expected.length > 0 && inTolerance === expected.length && extras <= 1,
    played: hits.length >= Math.max(1, Math.ceil(expected.length / 2)),
  };
}
