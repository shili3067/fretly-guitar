import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pluckSamples } from '../src/guitar-tone.js';

// 自相关估计基频
function estimate(data, sampleRate, from, to) {
  const start = Math.floor(sampleRate * 0.1);
  const size = 4096;
  let best = 0;
  let bestLag = 0;
  for (let lag = Math.floor(sampleRate / to); lag <= Math.ceil(sampleRate / from); lag++) {
    let sum = 0;
    for (let i = 0; i < size; i++) sum += data[start + i] * data[start + i + lag];
    if (sum > best) { best = sum; bestLag = lag; }
  }
  // 抛物线插值求小数延迟
  const corr = lag => { let s = 0; for (let i = 0; i < size; i++) s += data[start + i] * data[start + i + lag]; return s; };
  const a = corr(bestLag - 1), b = corr(bestLag), c = corr(bestLag + 1);
  return sampleRate / (bestLag + 0.5 * (a - c) / (a - 2 * b + c));
}

test('拨弦音高校准后误差 < 5 音分（E2 到 E5）', () => {
  for (const midi of [40, 45, 52, 59, 64, 69, 76]) {
    const f = 440 * 2 ** ((midi - 69) / 12);
    const { data, playbackRate } = pluckSamples(48000, f);
    const raw = estimate(data, 48000, f * 0.8, f * 1.2);
    const cents = 1200 * Math.log2(raw * playbackRate / f);
    assert.ok(Math.abs(cents) < 5, `midi ${midi}: ${cents.toFixed(2)} cents`);
  }
});

test('拨弦会自然衰减', () => {
  const { data } = pluckSamples(48000, 110);
  const rms = (a, b) => Math.sqrt(data.slice(a, b).reduce((s, v) => s + v * v, 0) / (b - a));
  assert.ok(rms(0, 4800) > rms(96000, 100800) * 4);
});
