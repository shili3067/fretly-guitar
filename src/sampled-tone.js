// Read instrument PCM zones and envelopes from a SoundFont file.
export const SONIVOX = 'soundfont/sonivox.sf2';
export const STEEL_GUITAR = 'samples/steel-guitar.sf2';
// 吉他音色；gain 把不同录音的响度对齐
export const GUITARS = {
  nylon: { file: 'samples/nylon-guitar.sf2', program: 0, gain: 2.5 },
  steel: { file: STEEL_GUITAR, program: 25, gain: 3 },
};
const banks = new WeakMap();
const soundFonts = new Map();
function loadSoundFont(file) {
  if (soundFonts.has(file)) return soundFonts.get(file);
  const loading = fetch((import.meta.env?.BASE_URL ?? './') + file).then(async response => {
    if (!response.ok) throw new Error('Instrument samples unavailable');
    return new DataView(await response.arrayBuffer());
  }).catch(error => { soundFonts.delete(file); throw error; });
  soundFonts.set(file, loading);
  return loading;
}

const signed = value => value > 32767 ? value - 65536 : value;
const timecents = (value, fallback = -12000) => 2 ** (signed(value ?? (fallback & 65535)) / 1200);

export function loadInstrument(context, program, file = SONIVOX) {
  if (!banks.has(context)) banks.set(context, new Map());
  const instruments = banks.get(context);
  const key = `${file}:${program}`;
  if (instruments.has(key)) return instruments.get(key);
  const loading = loadSoundFont(file).then(data => {
    const tag = at => String.fromCharCode(...new Uint8Array(data.buffer, at, 4));
    const u16 = at => data.getUint16(at, true);
    const u32 = at => data.getUint32(at, true);
    const chunks = {};
    const lengths = {};
    function readChunks(start, end) {
      for (let at = start; at + 8 <= end;) {
        const length = u32(at + 4);
        if (tag(at) === 'LIST') readChunks(at + 12, at + 8 + length);
        else { chunks[tag(at)] = at + 8; lengths[tag(at)] = length; }
        at += 8 + length + (length % 2);
      }
    }
    readChunks(12, data.byteLength);
    function zones(kind, start, end) {
      const bag = chunks[kind + 'bag'];
      const gen = chunks[kind + 'gen'];
      return Array.from({ length: end - start }, (_, i) => {
        const zone = new Map();
        for (let j = u16(bag + (start + i) * 4); j < u16(bag + (start + i + 1) * 4); j++) {
          zone.set(u16(gen + j * 4), u16(gen + j * 4 + 2));
        }
        return zone;
      });
    }
    let preset = chunks.phdr;
    const end = preset + lengths.phdr - 38;
    while (preset < end && (u16(preset + 20) !== program || u16(preset + 22) !== 0)) preset += 38;
    if (preset >= end) throw new Error(`Missing instrument ${program}`);
    const presetZone = zones('p', u16(preset + 24), u16(preset + 62)).find(zone => zone.has(41));
    const instrument = presetZone.get(41);
    const instrumentHeader = chunks.inst + instrument * 22;
    const instrumentZones = zones('i', u16(instrumentHeader + 20), u16(instrumentHeader + 42));
    // 没有 sampleID 的第一个 zone 是全局默认值
    const shared = instrumentZones[0]?.has(53) ? new Map() : instrumentZones[0];
    return instrumentZones.filter(zone => zone.has(53)).map(own => {
      const zone = new Map([...shared, ...own]);
      const header = chunks.shdr + zone.get(53) * 46;
      const start = u32(header + 20);
      const end = u32(header + 24);
      const rate = u32(header + 36);
      const buffer = context.createBuffer(1, end - start, rate);
      const pcm = buffer.getChannelData(0);
      for (let i = 0; i < pcm.length; i++) pcm[i] = data.getInt16(chunks.smpl + (start + i) * 2, true) / 32768;
      const range = zone.get(43) ?? 0x7f00;
      return { buffer, loop: Boolean((zone.get(54) ?? 0) & 1), low: range & 255, high: range >> 8,
        root: data.getUint8(header + 40) - data.getInt8(header + 41) / 100,
        loopStart: (u32(header + 28) - start) / rate, loopEnd: (u32(header + 32) - start) / rate,
        // 音量包络：起音跳过的采样（秒）、保持、衰减到 sustain 的时间、sustain 深度（dB）、释放
        offset: (zone.get(0) ?? 0) / rate,
        hold: timecents(zone.get(35)),
        decay: timecents(zone.get(36)),
        sustainDb: (zone.get(37) ?? 0) / 10,
        release: 2 ** ((signed(zone.get(38) ?? 53536) + signed(presetZone.get(38) ?? 0)) / 1200) };
    });
  }).catch(error => { instruments.delete(program); throw error; });
  instruments.set(program, loading);
  return loading;
}
