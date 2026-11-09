#!/usr/bin/env node
// 生成站内自编曲目到 assets/scores/<id>/：C 调卡农（公有领域，站内编配）和几首和弦跟练。
// 和弦跟练只用和弦、调性、速度这些基本信息，弹奏型是自己写的，不含原谱音符和歌词。
import fs from 'node:fs';

const OPEN = [64, 59, 55, 50, 45, 40];
// 品位，下标 0 = 1 弦，null = 不弹
const SHAPES = {
  C: [0, 1, 0, 2, 3, null], G: [3, 0, 0, 0, 2, 3], G7: [1, 0, 0, 0, 2, 3], Am: [0, 1, 2, 2, 0, null], F: [1, 1, 2, 3, null, null],
  Em: [0, 0, 0, 2, 2, 0], D: [2, 3, 2, 0, null, null], D7: [2, 1, 2, 0, null, null], B: [2, 4, 4, 4, 2, null], Cm: [3, 4, 5, 5, 3, null], Bm: [2, 3, 4, 4, 2, null],
  // Dsus4（DADGAD）调弦的指型
  'Dsus4*': [0, 0, 0, 0, 0, 0], 'G*': [0, 0, 0, 0, 2, 5], 'A*': [0, 0, 2, 2, 0, 7], 'Bm*': [0, 0, 4, 4, 2, null], 'Em*': [0, 0, 0, 2, 2, 2],
};
const DADGAD = [62, 57, 55, 50, 45, 38];
const bassOf = name => { const f = SHAPES[name]; for (let s = 5; s >= 0; s--) if (f[s] !== null) return { [s + 1]: f[s] }; return {}; };
const top = (name, string) => ({ [string]: SHAPES[name][string - 1] });

function render(id, comment, score, { capo = 0, tuning = OPEN } = {}) {
  const PER_ROW = 4, WIDTH = 720, LEFT = 30, HEIGHT = 112, TOP = 34;
  const barWidth = (WIDTH - LEFT - 10) / PER_ROW;
  const bars = [], events = [], rows = [];
  score.forEach((bar, b) => {
    const row = Math.floor(b / PER_ROW);
    const name = `system-${String(row + 1).padStart(2, '0')}.svg`;
    const left = LEFT + (b % PER_ROW) * barWidth;
    const right = left + barWidth;
    bars.push([name, +left.toFixed(2), +right.toFixed(2), WIDTH, HEIGHT, TOP - 4, []]);
    const parts = (rows[row] ??= { name, parts: [] }).parts;
    parts.push(`<text fill="rgba(255,255,255,0.5)" x="${left + 2}" y="${TOP - 26}" style="font:10px Arial, sans-serif;stroke:none">${b + 1}</text>`,
      `<rect fill="#FFFFFF" x="${right}" y="${TOP}" width="1" height="50.91"/>`);
    for (const [e, label] of bar.labels) parts.push(`<text fill="#FFFFFF" x="${left + barWidth * (.05 + e * .115)}" y="${TOP - 12}" style="font:italic 13px Georgia, serif;stroke:none">${label.replace('*', '')}</text>`);
    for (const { e, strings, len = 1, arrow } of bar.notes) {
      const x = left + barWidth * (.07 + e * .115);
      const frets = Array(6).fill(null);
      for (const [s, f] of Object.entries(strings)) frets[s - 1] = f;
      const notes = frets.flatMap((f, i) => f === null ? [] : [tuning[i] + f + capo]);
      events.push({ at: b * 4 + e / 2, duration: len / 2, notes, x: +x.toFixed(2), frets, ...(arrow ? { arrow, accent: e % 4 === 2 } : {}) });
      if (arrow) parts.push(`<text fill="#FFFFFF" text-anchor="middle" dominant-baseline="central" x="${x}" y="${TOP + 25}" style="font:15px Arial, sans-serif;stroke:none">${arrow}</text>`);
      else for (const [s, f] of Object.entries(strings)) {
        const y = TOP + (s - 1) * 10.18;
        parts.push(`<rect fill="#141516" x="${x - 5}" y="${y - 6}" width="10" height="12"/>`,
          `<text fill="#FFFFFF" text-anchor="middle" dominant-baseline="central" x="${x}" y="${y}" style="font:11.8px Arial, sans-serif;stroke:none">${f}</text>`);
      }
    }
  });
  const dir = new URL(`../assets/scores/${id}/`, import.meta.url);
  fs.mkdirSync(dir, { recursive: true });
  for (const { name, parts } of rows) {
    const lines = Array.from({ length: 6 }, (_, i) => `<rect fill="rgba(255,255,255,0.45)" x="${LEFT}" y="${TOP + i * 10.18}" width="${WIDTH - LEFT - 10}" height="0.9"/>`).join('');
    fs.writeFileSync(new URL(name, dir), `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">${lines}<rect fill="#FFFFFF" x="${LEFT}" y="${TOP}" width="1" height="50.91"/>${parts.join('')}</svg>\n`);
  }
  fs.writeFileSync(new URL('bars.js', dir), `// ${comment}\nexport const bars = ${JSON.stringify(bars)};\n`);
  fs.writeFileSync(new URL('events.js', dir), `export const events = [\n${events.map(event => '  ' + JSON.stringify(event)).join(',\n')}\n];\n`);
  console.log(`${id}: ${score.length} 小节，${events.length} 个事件`);
}

// ---------- C 调卡农：每小节两个和弦 ----------
const PROG = [['C', 'G'], ['Am', 'Em'], ['F', 'C'], ['F', 'G']];
// [旋律, 内声部 1, 内声部 2]，主题按原曲的 3–2–1–7–6–5–6–7 走
const THEME = {
  '0:0': [{ 1: 0 }, { 3: 0 }, { 2: 1 }], '0:1': [{ 2: 3 }, { 4: 0 }, { 3: 0 }],
  '1:0': [{ 2: 1 }, { 4: 2 }, { 3: 2 }], '1:1': [{ 2: 0 }, { 4: 2 }, { 3: 0 }],
  '2:0': [{ 3: 2 }, { 2: 1 }, { 1: 1 }], '2:1': [{ 3: 0 }, { 2: 1 }, { 1: 0 }],
  '3:0': [{ 3: 2 }, { 2: 1 }, { 1: 1 }], '3:1': [{ 2: 0 }, { 4: 0 }, { 3: 0 }],
};
const RUN = {
  '0:0': [[2, 1], [1, 0], [1, 3], [1, 0]], '0:1': [[2, 0], [2, 3], [1, 3], [2, 3]],
  '1:0': [[2, 1], [1, 0], [1, 5], [1, 0]], '1:1': [[2, 0], [1, 0], [1, 3], [1, 0]],
  '2:0': [[2, 1], [1, 1], [1, 5], [1, 1]], '2:1': [[2, 1], [1, 0], [1, 3], [1, 0]],
  '3:0': [[1, 1], [1, 5], [1, 8], [1, 5]], '3:1': [[1, 3], [2, 3], [2, 0], [2, 3]],
};
const section = half => PROG.map((pair, bar) => ({
  labels: pair.map((name, h) => [h * 4, name]),
  notes: pair.flatMap((name, h) => half(name, bar, h).map(note => ({ ...note, e: note.e + h * 4 }))),
}));
const arpeggio = section(name => [{ e: 0, strings: bassOf(name), len: 2 }, { e: 1, strings: top(name, 3) }, { e: 2, strings: top(name, 2) }, { e: 3, strings: top(name, 1) }]);
const theme = section((name, bar, h) => {
  const [melody, low, high] = THEME[`${bar}:${h}`];
  return [{ e: 0, strings: { ...bassOf(name), ...melody }, len: 4 }, { e: 1, strings: low }, { e: 2, strings: high }, { e: 3, strings: low }];
});
const run = section((name, bar, h) => RUN[`${bar}:${h}`].map(([s, f], e) => ({ e, strings: e === 0 ? { ...bassOf(name), [s]: f } : { [s]: f } })));
const ending = { labels: [[0, 'C']], notes: [{ e: 0, strings: { 5: 3, 4: 2, 3: 0, 2: 1, 1: 0 }, len: 8 }] };
render('canon-c', '帕赫贝尔《卡农》C 调，Fretly 站内编配（scripts/build-practice-songs.mjs 生成）', [...arpeggio, ...theme, ...run, ...theme, ...run, ending]);

// ---------- 和弦跟练 ----------
const STRUM = [[0, '↓'], [2, '↓'], [3, '↑'], [5, '↑'], [6, '↓'], [7, '↑']];
const strumBar = name => ({ labels: [[0, name]], notes: STRUM.map(([e, arrow]) => ({ e, arrow, len: 1,
  strings: Object.fromEntries(SHAPES[name].flatMap((f, i) => f === null ? [] : [[i + 1, f]])) })) });
const arpBar = name => {
  const seq = [bassOf(name), top(name, 3), top(name, 2), top(name, 1), top(name, 2), top(name, 3), top(name, 2), top(name, 3)];
  return { labels: [[0, name]], notes: seq.map((strings, e) => ({ e, strings, len: e === 0 ? 4 : 2 })) };
};
const twice = list => [...list, ...list];
render('kikujiro-chords', '和弦跟练：弹奏型为站内自编', twice(['Am', 'F', 'G', 'C', 'Am', 'F', 'D7', 'Em']).map(arpBar), { capo: 2 });
render('sheep-chords', '和弦跟练：弹奏型为站内自编', twice(['C', 'G', 'Am', 'F', 'C', 'G', 'D', 'G']).map(strumBar));
render('common-people-chords', '和弦跟练：弹奏型为站内自编', twice(['C', 'C', 'C', 'C', 'G7', 'G7', 'F', 'C']).map(strumBar));
render('creep-chords', '和弦跟练：弹奏型为站内自编', twice(['G', 'G', 'B', 'B', 'C', 'C', 'Cm', 'Cm']).map(arpBar));
render('end-of-world-chords', '和弦跟练：弹奏型为站内自编', twice(['G', 'Bm', 'C', 'D', 'G', 'Em', 'Am', 'D7']).map(arpBar), { capo: 3 });
render('end-of-world-dadgad', '抒情分解练习：DADGAD 调弦，弹奏型为站内自编', twice(['Dsus4*', 'Bm*', 'G*', 'A*', 'Dsus4*', 'Bm*', 'Em*', 'A*']).map(arpBar), { capo: 3, tuning: DADGAD });
