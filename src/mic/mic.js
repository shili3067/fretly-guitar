// 麦克风：只在用户打开时申请权限，只在本机分析，不录音、不上传。
import workletUrl from './onset-worklet.js?url';

export class Mic {
  constructor() { this.listeners = new Set(); this.active = false; }
  onOnset(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }

  async start(context) {
    if (this.active) return;
    if (!navigator.mediaDevices?.getUserMedia) throw new Error('这个浏览器不支持麦克风（手机需要 HTTPS）');
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    });
    if (!this.loaded) { await context.audioWorklet.addModule(workletUrl); this.loaded = true; }
    this.source = context.createMediaStreamSource(this.stream);
    this.node = new AudioWorkletNode(context, 'fretly-onset');
    this.node.port.onmessage = event => { for (const fn of this.listeners) fn(event.data); };
    // 接一个静音输出，保证 worklet 持续被调度
    this.sink = context.createGain();
    this.sink.gain.value = 0;
    this.source.connect(this.node).connect(this.sink).connect(context.destination);
    this.active = true;
  }

  stop() {
    this.active = false;
    this.source?.disconnect();
    this.node?.disconnect();
    this.sink?.disconnect();
    for (const track of this.stream?.getTracks() ?? []) track.stop();
    this.stream = null;
  }
}
