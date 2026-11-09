#!/usr/bin/env node
// 从完整的 GM 音色库里抽出一个乐器，写成只含它的小 SF2。
//   node scripts/extract-guitar-sf2.mjs MuseScore_General.sf2 public/samples/steel-guitar.sf2 [GM 音色号，默认 25]
import fs from 'node:fs';

const [input, output, programArg = '25'] = process.argv.slice(2);
if (!input || !output) { console.error('用法: extract-guitar-sf2.mjs <输入.sf2> <输出.sf2> [音色号]'); process.exit(1); }
const program = Number(programArg);
const src = fs.readFileSync(input);

const chunks = {};
(function walk(start, end) {
  for (let at = start; at + 8 <= end;) {
    const id = src.toString('latin1', at, at + 4);
    const size = src.readUInt32LE(at + 4);
    if (id === 'LIST') walk(at + 12, at + 8 + size);
    else chunks[id] = at + 8;
    at += 8 + size + (size % 2);
  }
})(12, src.length);

const u16 = at => src.readUInt16LE(at);
const u32 = at => src.readUInt32LE(at);
// 每个 zone 的生成器按原顺序保留（规范要求 keyRange 在最前、instrument / sampleID 在最后）
function zones(kind, first, last) {
  const bag = chunks[`${kind}bag`];
  const gen = chunks[`${kind}gen`];
  return Array.from({ length: last - first }, (_, i) => {
    const list = [];
    for (let j = u16(bag + (first + i) * 4); j < u16(bag + (first + i + 1) * 4); j++) list.push([u16(gen + j * 4), u16(gen + j * 4 + 2)]);
    return list;
  });
}

let preset = chunks.phdr;
while (u16(preset + 20) !== program || u16(preset + 22) !== 0) preset += 38;
const presetName = src.subarray(preset, preset + 20);
const presetZones = zones('p', u16(preset + 24), u16(preset + 38 + 24));
const instrumentId = presetZones.flat().find(([op]) => op === 41)[1];
const instHeader = chunks.inst + instrumentId * 22;
const instName = src.subarray(instHeader, instHeader + 20);
const instZones = zones('i', u16(instHeader + 20), u16(instHeader + 22 + 20));

// 复制用到的采样，每个后面按规范补 46 个零采样
const sampleIds = [...new Set(instZones.flat().filter(([op]) => op === 53).map(([, id]) => id))];
const pcm = [];
const headers = [];
let cursor = 0;
for (const id of sampleIds) {
  const head = chunks.shdr + id * 46;
  const [start, end, loopStart, loopEnd] = [u32(head + 20), u32(head + 24), u32(head + 28), u32(head + 32)];
  pcm.push(src.subarray(chunks.smpl + start * 2, chunks.smpl + end * 2), Buffer.alloc(92));
  const out = Buffer.from(src.subarray(head, head + 46));
  out.writeUInt32LE(cursor, 20);
  out.writeUInt32LE(cursor + end - start, 24);
  out.writeUInt32LE(cursor + loopStart - start, 28);
  out.writeUInt32LE(cursor + loopEnd - start, 32);
  out.writeUInt16LE(0, 42);
  out.writeUInt16LE(1, 44);
  headers.push(out);
  cursor += end - start + 46;
}

const name = buffer => { const out = Buffer.alloc(20); buffer.copy(out, 0, 0, 20); return out; };
const u16s = (...values) => { const out = Buffer.alloc(values.length * 2); values.forEach((v, i) => out.writeUInt16LE(v, i * 2)); return out; };
const generators = list => Buffer.concat([...list.flat().map(([op, value]) => u16s(op, value)), u16s(0, 0)]);
function bags(list) {
  const out = [];
  let gen = 0;
  for (const zone of list) { out.push(u16s(gen, 0)); gen += zone.length; }
  out.push(u16s(gen, 0));
  return Buffer.concat(out);
}
const pgenList = presetZones.map(zone => zone.map(([op, value]) => [op, op === 41 ? 0 : value]));
const igenList = instZones.map(zone => zone.map(([op, value]) => [op, op === 53 ? sampleIds.indexOf(value) : value]));

const presetRecord = Buffer.concat([name(presetName), u16s(program, 0, 0), Buffer.alloc(12)]);
const presetEnd = Buffer.concat([name(Buffer.from('EOP')), u16s(0, 0, presetZones.length), Buffer.alloc(12)]);

const chunk = (id, body) => Buffer.concat([Buffer.from(id, 'latin1'), (() => { const b = Buffer.alloc(4); b.writeUInt32LE(body.length); return b; })(), body, Buffer.alloc(body.length % 2)]);
const list = (id, parts) => chunk('LIST', Buffer.concat([Buffer.from(id, 'latin1'), ...parts]));
const zstr = text => { const b = Buffer.from(`${text}\0`, 'latin1'); return b.length % 2 ? Buffer.concat([b, Buffer.alloc(1)]) : b; };

const riff = chunk('RIFF', Buffer.concat([Buffer.from('sfbk'),
  list('INFO', [chunk('ifil', u16s(2, 1)), chunk('isng', zstr('EMU8000')), chunk('INAM', zstr('Fretly Steel Guitar')),
    chunk('ICOP', zstr('MIT. FluidR3 (c) 2000-2002, 2008 Frank Wen; MuseScore_General adaptation (c) 2018-19 S. Christian Collins'))]),
  list('sdta', [chunk('smpl', Buffer.concat(pcm))]),
  list('pdta', [
    chunk('phdr', Buffer.concat([presetRecord, presetEnd])), chunk('pbag', bags(pgenList)), chunk('pmod', Buffer.alloc(10)), chunk('pgen', generators(pgenList)),
    chunk('inst', Buffer.concat([name(instName), u16s(0), name(Buffer.from('EOI')), u16s(instZones.length)])),
    chunk('ibag', bags(igenList)), chunk('imod', Buffer.alloc(10)), chunk('igen', generators(igenList)),
    chunk('shdr', Buffer.concat([...headers, Buffer.alloc(46)])),
  ]),
]));
fs.writeFileSync(output, riff);

const all = Buffer.concat(pcm);
let peak = 0;
for (let i = 0; i + 1 < all.length; i += 2) peak = Math.max(peak, Math.abs(all.readInt16LE(i)));
console.log(`${instName.toString('latin1').replace(/\0.*/, '')}: ${sampleIds.length} 个采样，${(riff.length / 1e6).toFixed(2)} MB，峰值 ${(peak / 32768).toFixed(2)}`);
