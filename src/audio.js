import { GUITARS, loadInstrument } from './sampled-tone.js';
import { pluckBuffer } from './guitar-tone.js';
import { planRing } from './guitar-voice.js';
import { buildEffects } from './guitar-fx.js';

const MAX_RING = 4.5;
const FREE_RING = 1.6;
const SLIDE_SECONDS = .05;
// All lesson types share the audio clock and the same count-in.
export class Player {
  start({ bpm, length, events, backing = [], meter = 4, clickStep = 1, loop, demo, accompaniment = () => null, melody = () => true, onFrame, onEnd }) {
    const items = Array.from({ length: Math.ceil(length / clickStep) }, (_, index) => {
      const at = index * clickStep;
      return { at, frequency: at % meter === 0 ? 1000 : 720, duration: .035, volume: .12 };
    });
    for (const { at, midi } of backing) {
      items.push({ at, midi, beats: 2, volume: .07, type: 'steel', layer: 'backing' });
    }
    for (const event of events) {
      // 扫弦时各弦依次响起（约 12 ms 一根）：下扫从低音弦到高音弦，上扫反过来
      // 弦位推断使用绝对品位，谱面仍显示夹位起算的相对品位。
      const frets = event.scoreCapo && event.frets
        ? event.frets.map(fret => fret == null ? null : fret + event.scoreCapo) : event.frets;
      const notes = [...(event.notes ?? [])].sort((a, b) => event.arrow === '↑' ? b - a : a - b);
      notes.forEach((midi, i) => {
        // 重音：更响、扫得更快（各弦间隔更短）；同一节奏型里的弱音压低
        const stress = (event.accent === true ? 1.9 : event.accent === false ? .55 : 1) * (event.arrow === '↑' ? .75 : 1);
        const role = event.parts?.[event.notes.indexOf(midi)]?.role;
        const balance = role === 'melody' && notes.length > 1 ? 1.6 : role === 'inner' ? .75 : 1;
        items.push({ at: event.at, delay: notes.length < 2 ? 0 : !event.arrow ? i * .005 : i * (event.accent ? .011 : .018) * (.8 + Math.random() * .4), midi, beats: event.duration, max: 4.5,
          layer: event.layer ?? 'main', frets, accent: event.accent, legato: Array.isArray(event.legato) ? event.legato.includes(midi) : event.legato, letRing: event.letRing, mute: event.arrow === '×' || event.chord === '闷音',
          volume: (event.layer === 'melody' ? .075 : event.layer ? .035 : notes.length > 1 ? .045 : .1) * stress * balance, type: event.layer === 'melody' ? 'piano' : 'steel',
          enabled: event.layer === 'melody' ? melody : event.layer ? () => accompaniment() === event.layer : demo });
      });
    }
    planRing(items.filter(item => item.type === 'steel'), { length, meter });
    return this.playTimeline({ bpm, length, items, loop, countIn: 4, clickStep, transposable: true, onFrame, onEnd });
  }

  playExample(example, bpm, rate = 1, { onFrame, onEnd } = {}) {
    const items = (example.hits ?? []).map(at => ({ at, frequency: 700, duration: .06, volume: .12 }));
    for (const [i, notes] of (example.notes ?? []).entries()) {
      const at = example.beats?.[i] ?? i;
      for (const midi of notes) {
        items.push({ at, midi, beats: example.lengths?.[i] ?? .85, max: 4.5,
          volume: example.accents?.includes(i) ? .14 : notes.length > 1 ? .045 : .095, type: 'steel', exact: Boolean(example.lengths),
          // 推弦 / 回弦：{ at: 第几拍开始（相对这个音）, to: 推到的音, over: 用几拍推上去 }；揉弦：音的下标列表
          slides: example.bends?.[i]?.map(bend => ({ beats: bend.at, midi: bend.to, glide: bend.over })), vibrato: example.vibrato?.includes(i),
          // 效果器试听：fx 可以是一个或几个效果设置；fxOf[i] 指定第 i 个音用哪一个，-1 是不加效果（做「关 / 开」对比）
          fx: !example.fx ? null : (example.fxOf?.[i] ?? 0) < 0 ? null : example.fxOf?.[i] ?? 0 });
      }
    }
    const specs = example.fx ? [example.fx].flat() : [];
    const length = Math.max(...items.map(item => item.at), 0) + 1 + (specs.some(spec => spec.delay || spec.reverb) ? 1.5 : 0);
    this.disposeEffects();
    this.fxSpecs = { specs, bpm: bpm * rate };
    return this.playTimeline({ bpm, rate, length, items, onFrame, onEnd });
  }

  async playTimeline({ bpm, rate = 1, length, items, loop = () => false, countIn = 0, clickStep = 1, transposable = false, onFrame, onEnd }) {
    this.stop();
    this.bpm = bpm;
    const generation = this.generation;
    this.audio ??= new AudioContext();
    await this.audio.resume();
    if (generation !== this.generation) return;

    const sampledTypes = [...new Set(items.map(item => item.type))].filter(type => type === 'piano' || type === 'steel');
    if (sampledTypes.length) {
      const entries = await Promise.all(sampledTypes.map(async type =>
        [type, type === 'piano' ? await loadInstrument(this.audio, 0) : await this.loadGuitar()]));
      if (generation !== this.generation) return;
      this.samples = Object.fromEntries(entries);
    }
    // 吉他采样加载失败时退回合成拨弦，练习不能因此中断
    if (items.some(item => item.type === 'steel') && !this.samples.steel) for (const item of items) if (item.type === 'steel') item.type = 'pluck';
    // Prepare cached strings before starting the clock; never synthesize in a tight scheduling window.
    for (const midi of new Set(items.filter(item => item.type === 'pluck').map(item => item.midi))) {
      pluckBuffer(this.audio, 440 * 2 ** ((midi - 69) / 12));
    }
    items.sort((a, b) => a.at - b.at || (a.delay ?? 0) - (b.delay ?? 0));
    let anchorTime = this.audio.currentTime + .08;
    const firstBeat = -countIn * clickStep;
    let anchorBeat = firstBeat;
    let seconds = 60 / (this.bpm * rate);
    let next = -countIn;
    let pending = [];
    const beatAt = now => anchorBeat + (now - anchorTime) / seconds;
    // 给麦克风评分用：把音频时钟时间换算成拍（含预备拍，负数）
    this.beatAtTime = time => beatAt(time);
    this.loopLength = length;
    const itemAt = index => {
      if (index < 0) return { at: index * clickStep, frequency: index === -countIn ? 1000 : 720, duration: .035, volume: .12 };
      const cycle = Math.floor(index / items.length);
      if (!items.length || (cycle && !loop())) return null;
      const item = items[index % items.length];
      return { ...item, at: cycle * length + item.at };
    };

    const schedule = () => {
      const now = this.audio.currentTime;
      const beat = beatAt(now);
      if (beat >= length && !loop()) {
        clearInterval(this.timer);
        this.updateTempo = null;
        this.naturalEnd = true;
        onEnd?.();
        this.naturalEnd = false;
        return;
      }
      pending = pending.filter(note => note.when > now);
      for (let item = itemAt(next); item; item = itemAt(next)) {
        const when = anchorTime + (item.at - anchorBeat) * seconds + (item.delay ?? 0);
        if (when > now + .15) break;
        if (!item.skip && when >= now - .08 && (!item.enabled || item.enabled())) {
          const start = Math.max(when, this.audio.currentTime + .002);
          if (item.type === 'steel') {
            const node = this.guitarNote(start, item.midi + (transposable ? this.capo : 0), { ...this.ringOf(item, loop(), seconds), volume: item.volume, accent: item.accent, mute: item.mute, string: item.string, slides: item.slides?.map(slide => ({ time: slide.beats * seconds, glide: (slide.glide ?? 0) * seconds, midi: slide.midi + (transposable ? this.capo : 0) })), vibrato: item.vibrato, fx: item.fx });
            if (node) pending.push({ index: next, when: start, node });
            next++;
            continue;
          }
          const shift = transposable ? this.capo : 0;
          const frequency = item.frequency ?? 440 * 2 ** ((item.midi + shift - 69) / 12);
          const duration = item.duration ?? (item.type === 'pluck'
            ? Math.min(4.5, Math.max(2.2, item.beats * seconds))
            : Math.min(item.beats * seconds, item.max));
          const node = this.tone(start, frequency, duration, item.volume, item.type);
          if (node) pending.push({ index: next, when: start, node });
        }
        next++;
      }
      onFrame?.(beat < 0 ? Math.max(firstBeat, beat) : beat % length);
    };

    this.updateTempo = bpm => {
      const now = this.audio.currentTime;
      anchorBeat = beatAt(now);
      anchorTime = now;
      seconds = 60 / (bpm * rate);
      // Let sounds already starting ring. Only reschedule the queued future notes.
      for (const note of pending) {
        if (note.when <= now + .005) continue;
        note.node.stop(now);
        next = Math.min(next, note.index);
      }
      pending = pending.filter(note => note.when <= now + .005);
      schedule();
    };
    this.timer = setInterval(schedule, 20);
    schedule();
  }

  guitarTone = 'nylon';
  capo = 0; // 变调夹：曲目跟练时整体升高的半音数，改了立刻对后面的音生效
  setGuitarTone(name) { if (GUITARS[name]) this.guitarTone = name; }
  loadGuitar() {
    const { program, file } = GUITARS[this.guitarTone];
    return loadInstrument(this.audio, program, file).catch(() => null);
  }

  ringOf(item, looped, seconds) {
    if (item.exact) return { ring: item.beats * seconds, release: .1 };
    if (item.ring === undefined) return { ring: Math.max(item.beats * seconds, FREE_RING), release: .22 };
    const choked = looped ? item.chokeLoop : item.choke;
    return { ring: Math.min(MAX_RING, (looped ? item.ringLoop : item.ring) * seconds), release: choked ? .05 : .22 };
  }

  setTempo(bpm) {
    if (this.bpm === bpm) return;
    this.bpm = bpm;
    this.updateTempo?.(bpm);
  }

  async playNote(midi, type = 'pluck') {
    this.stop();
    const generation = this.generation;
    this.audio ??= new AudioContext();
    await this.audio.resume();
    if (generation !== this.generation) return;
    if (type === 'pluck') {
      const zones = await this.loadGuitar();
      if (generation !== this.generation) return;
      if (zones) {
        this.samples.steel = zones;
        this.guitarNote(this.audio.currentTime + .03, midi, { ring: FREE_RING, release: .22, volume: .12 });
        return;
      }
    }
    this.tone(this.audio.currentTime + .03, 440 * 2 ** ((midi - 69) / 12), .9, type === 'sine' ? .16 : .12, type);
  }

  tone(at, frequency, duration, volume, type = 'sine') {
    if (at < this.audio.currentTime) return;
    const gain = this.audio.createGain();
    let node;
    if (type === 'piano') {
      const midi = 69 + 12 * Math.log2(frequency / 440);
      const sample = this.samples[type].find(zone => Math.round(midi) >= zone.low && Math.round(midi) <= zone.high);
      if (!sample) return;
      node = this.sampleSource(sample, midi);
      gain.gain.setValueAtTime(volume * 3, at);
      gain.gain.exponentialRampToValueAtTime(volume * 0.35, at + duration);
      duration += .23;
      gain.gain.exponentialRampToValueAtTime(.0005, at + duration);
    } else if (type === 'pluck') {
      // Karplus-Strong 拨弦，见 guitar-tone.js
      const { buffer, playbackRate } = pluckBuffer(this.audio, frequency);
      node = this.audio.createBufferSource();
      node.buffer = buffer;
      node.playbackRate.value = playbackRate;
      duration = Math.min(duration, buffer.duration / playbackRate - 0.02);
      const release = Math.min(0.65, duration * 0.3);
      gain.gain.setValueAtTime(0.0005, at);
      gain.gain.linearRampToValueAtTime(volume * 1.6, at + 0.004);
      gain.gain.setValueAtTime(volume * 1.6, at + Math.max(0.01, duration - release));
      gain.gain.exponentialRampToValueAtTime(0.0005, at + duration);

    } else {
      node = this.audio.createOscillator();
      node.type = type;
      node.frequency.value = frequency;
      gain.gain.setValueAtTime(0.001, at);
      gain.gain.exponentialRampToValueAtTime(volume, at + Math.min(0.009, duration / 2));
      gain.gain.exponentialRampToValueAtTime(0.001, at + duration);
    }
    node.connect(gain).connect(this.audio.destination);
    this.nodes.add(node);
    node.onended = () => { node.disconnect(); gain.disconnect(); this.nodes.delete(node); };
    node.startedAt = at;
    node.start(at);
    node.stop(at + duration);
    return node;
  }

  sampleSource(sample, midi) {
    const node = this.audio.createBufferSource();
    node.buffer = sample.buffer;
    node.playbackRate.value = 2 ** ((midi - sample.root) / 12);
    node.loop = sample.loop && sample.loopEnd > sample.loopStart;
    node.loopStart = sample.loopStart;
    node.loopEnd = sample.loopEnd;
    return node;
  }

  /** 真实录音的一个吉他音：按音色库包络衰减，重音更亮，每一下略有差异 */
  guitarNote(at, midi, { ring, release, volume, accent, mute = false, string = 2.5, slides = [], vibrato = false, fx = null }) {
    const sample = this.samples.steel?.find(zone => midi >= zone.low && midi <= zone.high);
    if (!sample || at < this.audio.currentTime) return;
    const humanize = 1 + (Math.random() - .5) * .14;
    const start = at + Math.random() * .004;
    const seconds = mute ? .07 : Math.max(.02, ring);
    const fade = mute ? .02 : release;
    const node = this.sampleSource(sample, midi);
    const tone = this.audio.createBiquadFilter();
    tone.type = 'lowpass';
    tone.frequency.value = (mute ? 1400 : accent ? 18000 : accent === false ? 7000 : 14000) * humanize;
    const gain = this.audio.createGain();
    const peak = volume * GUITARS[this.guitarTone].gain * humanize * (mute ? 1.1 : 1);
    const hold = Math.min(sample.hold, seconds);
    const dbPerSecond = sample.sustainDb / sample.decay;
    gain.gain.setValueAtTime(.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + .002);
    gain.gain.setValueAtTime(peak, start + hold);
    gain.gain.exponentialRampToValueAtTime(Math.max(.0002, peak * 10 ** (-dbPerSecond * (seconds - hold) / 20)), start + Math.max(hold + .001, seconds));
    gain.gain.exponentialRampToValueAtTime(.0001, start + seconds + fade);
    let pitch = node.playbackRate.value;
    for (const slide of slides) {
      const target = 2 ** ((slide.midi - sample.root) / 12);
      node.playbackRate.setValueAtTime(pitch, start + slide.time);
      node.playbackRate.linearRampToValueAtTime(target, start + slide.time + Math.max(SLIDE_SECONDS, slide.glide ?? 0));
      pitch = target;
    }
    // 揉弦：音高在原音和略高一点之间来回，每秒五六次，起音后稍等一下再开始
    let wobble = null;
    if (vibrato) {
      wobble = this.audio.createOscillator();
      const depth = this.audio.createGain();
      wobble.frequency.value = 5.5;
      depth.gain.setValueAtTime(0, start);
      depth.gain.linearRampToValueAtTime(pitch * .018, start + .35);
      wobble.connect(depth).connect(node.playbackRate);
      wobble.start(start);
      wobble.stop(start + seconds + fade + .02);
    }
    // 低音弦略偏左、高音弦略偏右，像坐在琴前听
    const pan = this.audio.createStereoPanner();
    pan.pan.value = (2.5 - string) * .09;
    node.connect(tone).connect(gain).connect(pan).connect(fx !== null && this.fxSpecs?.specs[fx] ? this.effectsInput(fx) : this.guitarBus());
    this.nodes.add(node);
    node.onended = () => { wobble?.disconnect(); node.disconnect(); tone.disconnect(); gain.disconnect(); pan.disconnect(); this.nodes.delete(node); };
    node.startedAt = start;
    node.start(start, sample.offset);
    node.stop(start + seconds + fade + .02);
    return node;
  }

  /** 这次示范的效果链入口，第一次用到时才搭 */
  effectsInput(index) {
    this.effects ??= [];
    this.effects[index] ??= buildEffects(this.audio, this.fxSpecs.specs[index], this.fxSpecs.bpm, this.guitarBus());
    return this.effects[index].input;
  }

  disposeEffects() {
    for (const chain of this.effects ?? []) chain?.dispose();
    this.effects = null;
  }

  /** 所有吉他音的总线：一点房间混响让音连起来，压缩防止和弦叠加破音 */
  guitarBus() {
    if (this.bus) return this.bus;
    const context = this.audio;
    const compressor = context.createDynamicsCompressor();
    compressor.threshold.value = -16;
    compressor.ratio.value = 2.5;
    compressor.attack.value = .006;
    compressor.release.value = .18;
    compressor.connect(context.destination);
    const seconds = 1.3;
    const impulse = context.createBuffer(2, Math.floor(context.sampleRate * seconds), context.sampleRate);
    for (let channel = 0; channel < 2; channel++) {
      const data = impulse.getChannelData(channel);
      let low = 0;
      for (let i = Math.floor(context.sampleRate * .012); i < data.length; i++) {
        low += .28 * ((Math.random() * 2 - 1) - low);
        data[i] = low * Math.exp(-i / context.sampleRate / .32);
      }
    }
    const room = context.createConvolver();
    room.buffer = impulse;
    const wet = context.createGain();
    wet.gain.value = .11;
    // 琴箱感：提低频增加厚度，削一点箱鸣，提 3 kHz 让拨弦清楚
    const body = context.createBiquadFilter();
    body.type = 'lowshelf';
    body.frequency.value = 200;
    body.gain.value = 4;
    const boxy = context.createBiquadFilter();
    boxy.type = 'peaking';
    boxy.frequency.value = 450;
    boxy.Q.value = 1;
    boxy.gain.value = -2.5;
    const presence = context.createBiquadFilter();
    presence.type = 'peaking';
    presence.frequency.value = 3000;
    presence.Q.value = .8;
    presence.gain.value = 3;
    this.bus = body;
    body.connect(boxy).connect(presence);
    presence.connect(compressor);
    presence.connect(room).connect(wet).connect(compressor);
    return this.bus;
  }

  generation = 0;
  samples = {};
  nodes = new Set();
  stop() {
    this.generation++;
    this.beatAtTime = null;
    clearInterval(this.timer);
    this.updateTempo = null;
    if (!this.naturalEnd) {
      for (const node of this.nodes) node.stop();
      this.nodes.clear();
      // 延迟和混响的尾巴也一起掐掉
      this.disposeEffects();
    }
  }
}
