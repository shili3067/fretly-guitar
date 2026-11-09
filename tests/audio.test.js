import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Player } from '../src/audio.js';

function context() {
  const ctx = { currentTime: 0, sampleRate: 8000, destination: {}, buffers: 0, resume: async () => {},
    createBuffer: (_, length, sampleRate) => { ctx.buffers++; return { duration: length/sampleRate, copyToChannel() {} }; },
    createGain: () => ({ gain: {setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){},disconnect(){} }),
    createBufferSource: () => ({playbackRate:{value:1},connect(){return {connect(){}}},disconnect(){},start(at){this.startAt=at},stop(at){this.stopAt=at}}),
  };return ctx;
}
test('短时值拨弦仍有余音，音色在启动时预热，结束保留尾音但手动停止立即释放', async () => {
  const player = new Player();player.audio=context();
  const nativeSet=globalThis.setInterval,nativeClear=globalThis.clearInterval;
  let tick;
  globalThis.setInterval=fn=>{tick=fn;return 1};globalThis.clearInterval=()=>{};
  try {
    await player.playTimeline({bpm:120,length:1,items:[{at:0,midi:60,beats:.25,max:4.5,type:'pluck',volume:.1}],onEnd:()=>player.stop()});
    assert.equal(player.audio.buffers,1);
    const node=[...player.nodes][0];
    assert.ok(node.stopAt-node.startAt>=2.2,'八分/十六分音符不能把弦音截成短促一声');
    player.audio.currentTime=1;tick();
    assert.equal(player.nodes.size,1,'自然结束时保留尾音');
    player.stop();assert.equal(player.nodes.size,0,'用户停止或切换时终止旧音');
  } finally {globalThis.setInterval=nativeSet;globalThis.clearInterval=nativeClear;player.stop();}
});
