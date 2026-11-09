import fs from 'node:fs';
import { parseXml } from '../src/import/xml.js';

const scoreId = process.argv[2] ?? 'yi-wan-ci';
const tonic = Number(process.argv[3] ?? 60);
if (!['yi-wan-ci', 'internationale'].includes(scoreId) || !Number.isInteger(tonic)) throw new Error('Unsupported score or tonic');
const directory = new URL(`../assets/scores/${scoreId}/`, import.meta.url);
const { bars } = await import(new URL('bars.js', directory));
const { events } = await import(new URL('events.js', directory));
const degrees = [0, 2, 4, 5, 7, 9, 11];
const systems = new Map();
const numbers = path => path.match(/-?[\d.]+/g)?.map(Number) ?? [];
function readSystem(file) {
  if (systems.has(file)) return systems.get(file);
  const svg = parseXml(fs.readFileSync(new URL(file, directory), 'utf8'));
  const lines = svg.children.filter(node => node.tag === 'path').map(node => numbers(node.attrs.d ?? ''));
  const notes = [];
  for (const group of svg.children) for (const node of group.children) {
    if (!node.attrs.style?.startsWith('font:16px') || !/^[0-7]$/.test(node.text)) continue;
    const x = Number(node.attrs.x), y = Number(node.attrs.y);
    const underlines = new Set(lines.filter(a => a.length === 4 && a[1] === a[3] &&
      a[1] > y + 1 && a[1] < y + 8 && a[0] <= x + .02 && a[2] >= x - .02).map(a => a[1]));
    const dots = group.children.filter(child => child.attrs.d?.includes('A1.1111')).map(child => numbers(child.attrs.d))
      .filter(a => Math.abs(a[0] + 1.3636 - x) < .03).map(a => a[1]);
    const octave = dots.filter(dot => dot < y - 12).length - dots.filter(dot => dot > y).length;
    const duration = 2 ** -underlines.size;
    notes.push({ x, duration, notes: node.text === '0' ? [] : [tonic + degrees[Number(node.text) - 1] + 12 * octave] });
  }
  systems.set(file, notes);
  return notes;
}

const melody = bars.flatMap(([file, left, right], bar) => {
  const start = bar * 4;
  const notes = readSystem(file).filter(note => note.x >= left && note.x < right - 1).sort((a, b) => a.x - b.x);
  const guitar = events.filter(event => event.at >= start && event.at < start + 4);
  // Shared x positions in the original score align the two parts. Notes
  // between guitar attacks use the preceding numbered-notation duration.
  let at = 0;
  return notes.flatMap((note, i) => {
    const anchor = guitar.find(event => Math.abs(event.x - note.x) < .04);
    const remaining = notes.slice(i).reduce((sum, item) => sum + item.duration, 0);
    const position = anchor ? anchor.at - start : i === 0 ? Math.max(0, 4 - remaining) : at;
    const onset = Math.max(at, position);
    const duration = Math.min(note.duration, 4 - onset);
    if (duration <= 0) return [];
    at = onset + duration;
    return note.notes.length ? [{ ...note, duration, at: start + onset }] : [];
  });
});
fs.writeFileSync(new URL('melody.js', directory), `// Vocal melody extracted from the numbered notation in the source SVG.\nexport const melody = [\n${melody.map(note => '  ' + JSON.stringify(note)).join(',\n')}\n];\n`);
console.log(`${melody.length} melody notes`);
