#!/usr/bin/env node
// 卡农（帕赫贝尔，公有领域）D 调指弹，Fretly 站内编配：生成 assets/scores/canon/ 的谱面、小节与音符。
import fs from 'node:fs';

const OPEN = [64, 59, 55, 50, 45, 40];
// [低音弦, 低音品, 3 弦, 2 弦, 1 弦]
const CH = { D: [4, 0, 2, 3, 2], A: [5, 0, 2, 2, 0], Bm: [5, 2, 4, 3, 2], 'F#m': [6, 2, 2, 2, 2], G: [6, 3, 0, 0, 3] };
const PROG = ['D', 'A', 'Bm', 'F#m', 'G', 'D', 'G', 'A'];

// 第一段：低音 + 分解
const sectionA = PROG.map(name => {
  const [bs, bf, s3, s2, s1] = CH[name];
  return { name, notes: [[0, { [bs]: bf }, 2], [1, { 3: s3 }], [2, { 2: s2 }], [3, { 1: s1 }], [4, { 2: s2 }], [5, { 3: s3 }], [6, { 2: s2 }], [7, { 3: s3 }]] };
});
// 第二段：主题（每小节一个长音）在高音，内声部分解。[旋律, 内声部 1, 内声部 2]
const THEME = [[{ 1: 2 }, { 3: 2 }, { 2: 3 }], [{ 1: 0 }, { 3: 2 }, { 2: 2 }], [{ 2: 3 }, { 4: 4 }, { 3: 4 }], [{ 2: 2 }, { 4: 4 }, { 3: 2 }],
  [{ 2: 0 }, { 4: 0 }, { 3: 0 }], [{ 1: 5 }, { 3: 2 }, { 2: 3 }], [{ 2: 0 }, { 4: 0 }, { 3: 0 }], [{ 2: 2 }, { 4: 2 }, { 3: 2 }]];
const sectionB = PROG.map((name, i) => {
  const [bs, bf] = CH[name];
  const [mel, low, high] = THEME[i];
  return { name, notes: [[0, { [bs]: bf, ...mel }, 4], [1, low], [2, high], [3, low], [4, { [bs]: bf }], [5, low], [6, high], [7, low]] };
});
// 第三段：八分音符旋律。[弦, 品]
const RUN = [
  [[2, 3], [1, 2], [1, 5], [1, 3], [1, 2], [2, 3], [1, 2], [1, 0]],
  [[2, 2], [1, 0], [1, 5], [1, 3], [1, 0], [2, 2], [1, 0], [2, 3]],
  [[2, 3], [1, 2], [1, 7], [1, 5], [1, 2], [2, 3], [1, 2], [1, 0]],
  [[2, 2], [1, 2], [1, 5], [1, 2], [2, 2], [1, 2], [1, 0], [2, 3]],
  [[2, 0], [2, 3], [1, 3], [1, 2], [2, 3], [2, 0], [2, 3], [1, 0]],
  [[2, 3], [1, 2], [1, 5], [1, 2], [2, 3], [1, 2], [1, 5], [1, 2]],
  [[2, 0], [2, 3], [1, 3], [2, 3], [2, 0], [2, 3], [1, 3], [1, 2]],
  [[2, 2], [1, 0], [1, 5], [1, 0], [2, 2], [1, 0], [2, 2], [2, 0]],
];
const sectionC = PROG.map((name, i) => {
  const [bs, bf] = CH[name];
  return { name, notes: RUN[i].map(([s, f], e) => [e, e % 4 === 0 ? { [bs]: bf, [s]: f } : { [s]: f }]) };
});
const ending = { name: 'D', notes: [[0, { 4: 0, 3: 2, 2: 3, 1: 2 }, 8]] };
const score = [...sectionA, ...sectionB, ...sectionC, ending];

const PER_ROW = 4;
const WIDTH = 720;
const LEFT = 30;
const HEIGHT = 112;
const TOP = 34; // 1 弦的 y
const bars = [];
const events = [];
const rows = [];
const barWidth = (WIDTH - LEFT - 10) / PER_ROW;
score.forEach((bar, b) => {
  const row = Math.floor(b / PER_ROW);
  const name = `system-${String(row + 1).padStart(2, '0')}.svg`;
  const left = LEFT + (b % PER_ROW) * barWidth;
  const right = left + barWidth;
  bars.push([name, +left.toFixed(2), +right.toFixed(2), WIDTH, HEIGHT, TOP - 4, []]);
  (rows[row] ??= { name, parts: [] }).parts.push(`<text fill="#FFFFFF" x="${left + 6}" y="${TOP - 12}" style="font:italic 13px Georgia, serif;stroke:none">${bar.name.replace('#', '♯')}</text>`,
    `<text fill="rgba(255,255,255,0.5)" x="${left + 2}" y="${TOP - 26}" style="font:10px Arial, sans-serif;stroke:none">${b + 1}</text>`,
    `<rect fill="#FFFFFF" x="${right}" y="${TOP}" width="1" height="50.91"/>`);
  for (const [e, strings, len = 1] of bar.notes) {
    const x = left + barWidth * (.07 + e * .115);
    const frets = Array(6).fill(null);
    for (const [s, f] of Object.entries(strings)) frets[s - 1] = f;
    events.push({ at: b * 4 + e / 2, duration: len / 2, notes: frets.flatMap((f, i) => f === null ? [] : [OPEN[i] + f]), x: +x.toFixed(2), frets });
    for (const [s, f] of Object.entries(strings)) {
      const y = TOP + (s - 1) * 10.18;
      rows[row].parts.push(`<rect fill="#141516" x="${x - 5}" y="${y - 6}" width="10" height="12"/>`,
        `<text fill="#FFFFFF" text-anchor="middle" dominant-baseline="central" x="${x}" y="${y}" style="font:11.8px Arial, sans-serif;stroke:none">${f}</text>`);
    }
  }
});
const dir = new URL('../assets/scores/canon/', import.meta.url);
fs.mkdirSync(dir, { recursive: true });
for (const { name, parts } of rows) {
  const lines = Array.from({ length: 6 }, (_, i) => `<rect fill="rgba(255,255,255,0.45)" x="${LEFT}" y="${TOP + i * 10.18}" width="${WIDTH - LEFT - 10}" height="0.9"/>`).join('');
  const start = `<rect fill="#FFFFFF" x="${LEFT}" y="${TOP}" width="1" height="50.91"/>`;
  fs.writeFileSync(new URL(name, dir), `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">${lines}${start}${parts.join('')}</svg>\n`);
}
fs.writeFileSync(new URL('bars.js', dir), `// 帕赫贝尔《卡农》，Fretly 站内编配（scripts/build-canon.mjs 生成）\nexport const bars = ${JSON.stringify(bars)};\n`);
fs.writeFileSync(new URL('events.js', dir), `export const events = [\n${events.map(event => '  ' + JSON.stringify(event)).join(',\n')}\n];\n`);
console.log(`${score.length} 小节，${events.length} 个音，${rows.length} 行`);
