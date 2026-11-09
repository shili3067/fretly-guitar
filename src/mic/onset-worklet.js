// AudioWorklet：高通 + 能量突增检测拨弦起音，回传起音的音频时钟时间（秒）。
// 每块 128 个采样（48 kHz 下约 2.7 ms），时间精度足够判断 ±10 ms 的节奏偏差。
class OnsetProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.prev = 0;
    this.hp = 0;
    this.slow = 1e-4;
    this.lastOnset = -1;
    this.lastEnergy = 0;
    this.port.onmessage = event => { if (event.data?.sensitivity) this.ratio = event.data.sensitivity; };
    this.ratio = 4;
  }
  process(inputs) {
    const channel = inputs[0]?.[0];
    if (!channel) return true;
    let energy = 0;
    let peakIndex = 0;
    let peak = 0;
    for (let i = 0; i < channel.length; i++) {
      // 一阶高通（约 150 Hz），去掉低频嗡声和桌面震动
      this.hp = 0.98 * (this.hp + channel[i] - this.prev);
      this.prev = channel[i];
      const v = this.hp * this.hp;
      energy += v;
      if (v > peak) { peak = v; peakIndex = i; }
    }
    energy /= channel.length;
    const now = currentTime + peakIndex / sampleRate;
    const rising = energy > this.lastEnergy * 1.8;
    if (energy > this.slow * this.ratio && energy > 2e-6 && rising && now - this.lastOnset > 0.07) {
      this.lastOnset = now;
      this.port.postMessage({ time: now, level: Math.sqrt(energy) });
    }
    this.lastEnergy = energy;
    // 慢速包络：约 0.3 秒时间常数
    this.slow = this.slow * 0.97 + energy * 0.03;
    return true;
  }
}
registerProcessor('fretly-onset', OnsetProcessor);
