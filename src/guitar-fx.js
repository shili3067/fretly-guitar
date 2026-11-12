// 电吉他课的效果器试听：用 Web Audio 搭一条和真实效果链同样顺序的信号链。
// 示范用的还是吉他采样，所以只能听出「这个效果大概是什么声音」，不等于真电吉他加真效果器。
//
// spec 各项都可以不写：
//   pickup: 'bridge' | 'neck'            琴桥位更亮、琴颈位更暖
//   tone: 0–10                           音色旋钮，越小高频削得越多
//   compress: true                       压缩：大声变小、小声变大，尾音更长
//   wah: true                            自动哇音（扫频）
//   drive: 'overdrive' | 'distortion' | 'fuzz'
//   eq: [低, 中, 高]                      每段 0–10，5 是不动
//   chorus | phaser | flanger: true      调制
//   delay: { beats, feedback, mix }      延迟时间按拍算，跟着示范速度走
//   reverb: 0–1                          房间大小
export const FX_ORDER = ['调音', '压缩 / 哇音', '过载 / 失真', '均衡', '调制', '延迟', '混响'];

const DRIVES = {
  overdrive: { gain: 6, curve: x => Math.tanh(x), cut: 5200, level: .5 },
  distortion: { gain: 30, curve: x => Math.tanh(x * 1.6), cut: 4200, level: .32 },
  fuzz: { gain: 120, curve: x => Math.max(-1, Math.min(1, x * 3)), cut: 3200, level: .26 },
};

function shaper(context, kind) {
  const { gain, curve } = DRIVES[kind];
  const node = context.createWaveShaper();
  const size = 2048;
  const table = new Float32Array(size);
  for (let i = 0; i < size; i++) table[i] = curve(((i / (size - 1)) * 2 - 1) * gain);
  node.curve = table;
  node.oversample = '4x';
  return node;
}

function filter(context, type, frequency, gain = 0, q = .8) {
  const node = context.createBiquadFilter();
  node.type = type;
  node.frequency.value = frequency;
  node.gain.value = gain;
  node.Q.value = q;
  return node;
}

function lfo(context, rate, depth, target, stops) {
  const osc = context.createOscillator();
  const amount = context.createGain();
  osc.frequency.value = rate;
  amount.gain.value = depth;
  osc.connect(amount).connect(target);
  osc.start();
  stops.push(osc);
}

function roomImpulse(context, seconds) {
  const impulse = context.createBuffer(2, Math.floor(context.sampleRate * seconds), context.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const data = impulse.getChannelData(channel);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / context.sampleRate / (seconds / 4));
  }
  return impulse;
}

/** 搭好一条效果链，返回入口和拆除函数。destination 是原来的吉他总线 */
export function buildEffects(context, spec, bpm, destination) {
  const stops = [];
  const nodes = [];
  const input = context.createGain();
  let tail = input;
  const add = node => { nodes.push(node); tail.connect(node); tail = node; return node; };

  // 拾音器和音色旋钮：都是在调高频
  if (spec.pickup === 'bridge') add(filter(context, 'highshelf', 2500, 7));
  if (spec.pickup === 'neck') add(filter(context, 'lowpass', 2200));
  if (spec.tone !== undefined) add(filter(context, 'lowpass', 800 + spec.tone ** 2 * 160));
  if (spec.compress) {
    const squeeze = add(context.createDynamicsCompressor());
    squeeze.threshold.value = -40;
    squeeze.ratio.value = 10;
    squeeze.attack.value = .004;
    squeeze.release.value = .25;
    add(context.createGain()).gain.value = 2.6;
  }
  if (spec.wah) {
    const sweep = add(filter(context, 'bandpass', 1100, 0, 6));
    lfo(context, 2, 800, sweep.frequency, stops);
    add(context.createGain()).gain.value = 2.5;
  }
  if (spec.drive) {
    const { cut, level } = DRIVES[spec.drive];
    add(filter(context, 'highpass', 90));
    add(shaper(context, spec.drive));
    add(filter(context, 'lowpass', cut));
    add(context.createGain()).gain.value = level;
  }
  if (spec.eq) {
    const [low, mid, high] = spec.eq.map(value => (value - 5) * 2.4);
    add(filter(context, 'lowshelf', 180, low));
    add(filter(context, 'peaking', 800, mid, .9));
    add(filter(context, 'highshelf', 3200, high));
  }
  // 调制：干声和一路被晃动的声音混在一起
  const modulated = (build) => {
    const dry = context.createGain();
    const wet = context.createGain();
    const out = context.createGain();
    tail.connect(dry).connect(out);
    const first = build(wet);
    tail.connect(first);
    wet.connect(out);
    nodes.push(dry, wet, out, first);
    tail = out;
  };
  if (spec.chorus) modulated(wet => {
    const line = context.createDelay(.05);
    line.delayTime.value = .02;
    lfo(context, 1.1, .004, line.delayTime, stops);
    line.connect(wet);
    wet.gain.value = .8;
    return line;
  });
  if (spec.flanger) modulated(wet => {
    const line = context.createDelay(.02);
    line.delayTime.value = .004;
    lfo(context, .25, .003, line.delayTime, stops);
    const back = context.createGain();
    back.gain.value = .7;
    line.connect(back).connect(line);
    line.connect(wet);
    wet.gain.value = .9;
    nodes.push(back);
    return line;
  });
  if (spec.phaser) modulated(wet => {
    const stages = Array.from({ length: 4 }, () => filter(context, 'allpass', 700));
    stages.reduce((a, b) => a.connect(b));
    for (const stage of stages) lfo(context, .5, 500, stage.frequency, stops);
    stages.at(-1).connect(wet);
    wet.gain.value = 1;
    nodes.push(...stages);
    return stages[0];
  });
  const out = context.createGain();
  tail.connect(out);
  nodes.push(out);
  if (spec.delay) {
    const { beats = .75, feedback = .35, mix = .4 } = spec.delay;
    const line = context.createDelay(4);
    line.delayTime.value = Math.min(3.9, beats * 60 / bpm);
    const back = context.createGain();
    back.gain.value = feedback;
    const wet = context.createGain();
    wet.gain.value = mix;
    tail.connect(line);
    line.connect(back).connect(line);
    line.connect(wet).connect(out);
    nodes.push(line, back, wet);
  }
  let last = out;
  if (spec.reverb) {
    const room = context.createConvolver();
    room.buffer = roomImpulse(context, .6 + spec.reverb * 3.4);
    const wet = context.createGain();
    wet.gain.value = .25 + spec.reverb * .35;
    const mixed = context.createGain();
    out.connect(mixed);
    out.connect(room).connect(wet).connect(mixed);
    nodes.push(room, wet, mixed);
    last = mixed;
  }
  last.connect(destination);
  return {
    input,
    dispose() {
      for (const osc of stops) { try { osc.stop(); } catch { /* 已经停了 */ } }
      for (const node of [input, ...nodes]) node.disconnect();
    },
  };
}
