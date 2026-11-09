// Karplus-Strong 拨弦合成：一段噪声在延迟线里反复平均，听起来像真的拨弦。
// 延迟线长度只能取整数，所以生成后用 playbackRate 把音高校准回来（误差 < 1 音分）。
const cache = new Map();

export function pluckSamples(sampleRate, frequency, { seconds = 5, brightness = 0.38, seed = 1 } = {}) {
  const period = Math.max(2, Math.round(sampleRate / frequency - 0.5));
  // KS 环路的实际周期 = N + 0.5 个采样（两点平均带来半个采样延迟）
  const actual = sampleRate / (period + 0.5);
  const length = Math.floor(sampleRate * seconds);
  const out = new Float32Array(length);
  let rand = seed >>> 0 || 1;
  const noise = () => { rand = (Math.imul(rand, 1664525) + 1013904223) >>> 0; return rand / 2147483648 - 1; };
  // 初始激励：低通过的噪声，brightness 越小越柔和（像指肚拨弦）
  let lp = 0;
  const buffer = new Float32Array(period);
  for (let i = 0; i < period; i++) { lp += brightness * (noise() - lp); buffer[i] = lp; }
  let mean = buffer.reduce((a, b) => a + b, 0) / period;
  for (let i = 0; i < period; i++) buffer[i] -= mean;
  // 延长自然衰减；不同弦的余音可以重叠，避免短音被硬切成颗粒。
  const t60 = Math.max(2.8, Math.min(5, 5.5 - frequency / 600));
  const gain = Math.pow(10, -3 / (t60 * actual));
  let index = 0;
  let previous = buffer[period - 1];
  let peak = 0;
  for (let n = 0; n < length; n++) {
    const current = buffer[index];
    const next = gain * 0.5 * (current + previous);
    previous = current;
    buffer[index] = next;
    out[n] = current;
    if (Math.abs(current) > peak) peak = Math.abs(current);
    index = (index + 1) % period;
  }
  if (peak > 0) for (let n = 0; n < length; n++) out[n] /= peak;
  return { data: out, playbackRate: frequency / actual };
}

/** 取（并缓存）某个频率的拨弦 AudioBuffer */
export function pluckBuffer(context, frequency) {
  const key = `${context.sampleRate}:${frequency.toFixed(2)}`;
  let entry = cache.get(key);
  if (!entry) {
    const { data, playbackRate } = pluckSamples(context.sampleRate, frequency, { seed: Math.round(frequency * 7) });
    const buffer = context.createBuffer(1, data.length, context.sampleRate);
    buffer.copyToChannel(data, 0);
    entry = { buffer, playbackRate };
    if (cache.size > 120) cache.delete(cache.keys().next().value);
    cache.set(key, entry);
  }
  return entry;
}
