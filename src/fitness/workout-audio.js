export const cueLabels = {
  ready: '准备倒数',
  start: '动作开始',
  rest: '休息开始',
  count: '最后三秒',
  set: '一组结束',
  finish: '全部结束',
  beat: '循环军鼓',
};
export const rhythms = [
  { name: '四拍重音', steps: [2, 0, 1, 0, 2, 0, 1, 0] },
  { name: '摇滚反拍', steps: [1, 0, 2, 0, 1, 1, 2, 0] },
  { name: '切分军鼓', steps: [2, 0, 1, 1, 2, 1, 0, 1] },
  { name: '双击滚奏', steps: [2, 1, 1, 1, 2, 1, 2, 1] },
  { name: '半拍留白', steps: [2,0,0,0,1,0,0,0] },
  { name: '连续反拍', steps: [0,2,0,1,0,2,0,1] },
  { name: '三三二', steps: [2,1,1,2,1,1,2,1] },
  { name: '尾拍双击', steps: [2,0,1,0,2,0,1,1] },
  { name: '拍前轻击', steps: [2,1,2,0,1,1,2,0] },
  { name: '末拍留空', steps: [2,1,1,0,2,1,0,0] },
  { name: '三拍行进', steps: [2,0,1,0,1,1] },
  { name: '六八摇摆', steps: [2,1,1,2,0,1] },
  { name: '七拍格 · 2+2+3', steps: [2,1,2,1,2,1,1] },
  { name: '五拍 · 3+2', steps: [2,0,1,0,1,0,2,0,1,0] },
  { name: '两小节问答', steps: [2,0,1,0,2,1,0,0,2,0,1,1,0,1,2,1] },
  { name: '两小节渐密', steps: [2,0,0,0,1,0,1,0,2,0,1,1,2,1,1,1] },
];
export function drumStep(bank, accent, volume, delay = 0) {
  if (accent)
    bank?.hit(
      delay,
      accent === 2 ? 190 : 245,
      accent === 2 ? 0.15 : 0.065,
      (volume / 100) * (accent === 2 ? 0.8 : 0.32),
      0.82,
    );
}
export const defaultSound = {
  bpm: 96,
  pattern: rhythms[2].steps,
  channels: Object.fromEntries(
    Object.keys(cueLabels).map((key) => [key, { enabled: true, volume: key === 'beat' ? 30 : 65 }]),
  ),
};

export function readSound() {
  try {
    const stored = JSON.parse(localStorage.getItem('fitness_mat_sound'));
    if (!stored) return defaultSound;
    const channels = Object.fromEntries(
      Object.entries(defaultSound.channels).map(([key, base]) => {
        const ch = stored.channels?.[key];
        return [
          key,
          {
            enabled: typeof ch?.enabled === 'boolean' ? ch.enabled : base.enabled,
            volume: Number.isFinite(ch?.volume) ? Math.max(0, Math.min(100, ch.volume)) : base.volume,
          },
        ];
      }),
    );
    return {
      channels,
      bpm: Number.isFinite(stored.bpm) ? Math.max(40, Math.min(200, stored.bpm)) : 96,
      pattern:
        Array.isArray(stored.pattern) && [6,7,8,10,16].includes(stored.pattern.length) && stored.pattern.every((n) => [0, 1, 2].includes(n))
          ? stored.pattern
          : defaultSound.pattern,
    };
  } catch {
    return defaultSound;
  }
}
export function openDrums() {
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) return null;
  try {
    const ctx = new Context();
    void ctx.resume().catch(() => {});
    const noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.45), ctx.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    function hit(delay, hz, length, level, snare) {
      if (!level || ctx.state === 'closed') return;
      const start = ctx.currentTime + delay;
      function envelope(source, output, volume) {
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), start + 0.004);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
        output.connect(gain).connect(ctx.destination);
        source.start(start);
        source.stop(start + length);
      }
      const tone = ctx.createOscillator();
      tone.frequency.setValueAtTime(hz, start);
      tone.frequency.exponentialRampToValueAtTime(hz * 0.85, start + length);
      envelope(tone, tone, level * 0.32);
      const wire = ctx.createBufferSource();
      wire.buffer = noise;
      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 1300;
      wire.connect(filter);
      envelope(wire, filter, level * snare);
    }
    return { hit, close: () => ctx.close().catch(() => {}) };
  } catch {
    return null;
  }
}
export function playCue(bank, settings, key, remaining = 3, offset = 0, preview = false) {
  const strikes = {
    ready: [[0, 370, 0.09]],
    start: [[0, 270, 0.42]],
    rest: [[0, 115, 0.36]],
    count: [[0, 650 + (3 - remaining) * 200, 0.09]],
    set: [
      [0, 320, 0.09],
      [0.14, 320, 0.09],
    ],
    finish: [
      [0, 260, 0.12],
      [0.12, 330, 0.1],
      [0.24, 415, 0.12],
      [0.42, 520, 0.4],
    ],
  };
  const channel = settings.channels[key];
  if (preview || channel.enabled)
    for (const [delay, hz, length] of strikes[key])
      bank?.hit(offset + delay, hz, length, channel.volume / 100, key === 'rest' ? 0.09 : 0.36);
  if (!preview)
    navigator.vibrate?.(
      { ready: 35, start: 100, rest: 60, count: 40, set: [45, 70, 45], finish: [70, 60, 70, 60, 160] }[key],
    );
}
