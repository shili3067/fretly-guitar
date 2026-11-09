#!/usr/bin/env node
// 修正站内曲谱：谱面灰色的延音音符不重新拨弦，并入前一个音。可重复运行。
import fs from 'node:fs';
import { songScores } from '../src/lessons.js';
import { decodeSystem, extendTie, underLetRing } from '../src/import/nier.js';
import { parseXml } from '../src/import/xml.js';

const OPEN = [64, 59, 55, 50, 45, 40];
const done = new Set();
for (const entry of Object.values(songScores)) {
  const score = entry.levels?.[0]?.[1];
  if (!score?.directory || !score.svgBars || done.has(score.directory)) continue;
  done.add(score.directory);
  const dir = `assets/scores/${score.directory}`;
  const file = `${dir}/events.js`;
  if (!fs.existsSync(file)) continue;
  // 只处理本解码器认识的谱面版式
  if (fs.readFileSync(`${dir}/${score.svgBars[0][0]}`, 'utf8').includes('at-surface-svg')) continue;
  const { events } = await import(new URL(`../${file}`, import.meta.url));
  const compact = events.some(event => event.frets);
  const systems = new Map();
  const system = (name, top) => {
    if (!systems.has(name)) systems.set(name, decodeSystem(parseXml(fs.readFileSync(`${dir}/${name}`, 'utf8')), top, { compactTab: compact }));
    return systems.get(name);
  };
  // 有的谱存的音高带变调夹，和谱面数字差一个固定音程
  let capo = null;
  const tiesAt = new Map();
  const kept = [];
  let merged = 0;
  let changed = 0;
  let unmatched = 0;
  for (const event of [...events].sort((a, b) => a.at - b.at)) {
    const bar = score.svgBars[Math.floor(event.at / score.meter)];
    let ties = [];
    let extra = {};
    if (event.repeat) ({ ties, extra } = tiesAt.get(Math.round((event.at - score.meter) * 1e4)) ?? { ties: [], extra: {} });
    else if (bar) {
      const note = system(bar[0], bar[5] + 4).find(item => Math.abs(item.x - event.x) < .06);
      if (note?.notes.length && capo === null) capo = Math.min(...event.notes) - Math.min(...note.notes);
      if (note) {
        ties = note.ties.map(midi => midi + (capo ?? 0));
        if (note.legato.length) extra.legato = note.legato.map(midi => midi + (capo ?? 0));
        if (underLetRing(system(bar[0], bar[5] + 4), bar[1], bar[2], event.x)) extra.letRing = true;
      } else unmatched++;
    }
    tiesAt.set(Math.round(event.at * 1e4), { ties, extra });
    if (extra.legato && JSON.stringify(event.legato) !== JSON.stringify(extra.legato)) { event.legato = extra.legato; changed++; }
    if (extra.letRing && !event.letRing) { event.letRing = true; changed++; }
    for (const midi of ties) {
      if (!event.notes.includes(midi)) continue;
      extendTie(kept, midi, event.at + event.duration);
      event.notes = event.notes.filter(note => note !== midi);
      if (event.frets) event.frets = event.frets.map((fret, string) => fret !== null && OPEN[string] + fret === midi ? null : fret);
      merged++;
    }
    if (event.notes.length) kept.push(event);
  }
  const text = fs.readFileSync(file, 'utf8');
  const start = text.indexOf('export const events');
  const end = text.lastIndexOf('];') + 2;
  if (start < 0 || text.slice(end).trim()) { console.log(`${score.directory}: 跳过，文件结构不同`); continue; }
  if (merged || changed) fs.writeFileSync(file, `${text.slice(0, start)}export const events = [\n${kept.map(event => '  ' + JSON.stringify(event)).join(',\n')}\n];\n`);
  console.log(`${score.directory}: 并入 ${merged} 个延音，连线/let ring 标记 ${changed}，未匹配 ${unmatched}，共 ${events.length} → ${kept.length} 个事件`);
}
