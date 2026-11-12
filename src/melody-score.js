// Render the beginner arrangements as complete six-line scores, using the
// same events for the printed notes, playback and the moving cursor.
// 画法对齐导入的曲谱：浅灰弦线、黑色品位数字、谱下符干和符杠表示时值。
const chordShapes = { D: [-1, -1, 0, 2, 3, 2], G: [3, 2, 0, 0, 0, 3], A: [-1, 0, 2, 2, 2, 0] };
const INK = '#1a1a1a';
const LINE = '#a5a5a5';
const PAPER = '#faf9f6';
const STRING_GAP = 10;

function chordDiagram(name, x) {
  const shape = chordShapes[name];
  if (!shape) return '';
  const strings = shape.map((fret, i) => {
    const offset = i * 7;
    const marker = fret > 0
      ? `<circle cx="${offset}" cy="${20 + (fret - .5) * 7}" r="2.7" fill="${INK}"/>`
      : `<text x="${offset}" y="17" text-anchor="middle" fill="${INK}" font-size="8">${fret === 0 ? '○' : '×'}</text>`;
    return `<path d="M${offset} 20v21" stroke="${INK}" stroke-width=".7"/>${marker}`;
  });
  const frets = Array.from({ length: 4 }, (_, i) => `<path d="M0 ${20 + i * 7}h35" stroke="${INK}" stroke-width="${i ? .7 : 2}"/>`);
  return `<g transform="translate(${x} 2)"><text x="17" y="8" text-anchor="middle" fill="${INK}" font-family="Georgia,serif" font-style="italic" font-size="12">${name}</text>${frets.join('')}${strings.join('')}</g>`;
}

// 一小节的符干、符杠、符尾和附点。同一拍里的八分 / 十六分音符连成一组。
function rhythm(notes, meter, stemTop, stemEnd) {
  const out = [];
  const beam = (x1, x2, y) => out.push(`<path d="M${x1 - .4} ${y - 2.4}H${x2 + .4}V${y}H${x1 - .4}Z" fill="${INK}"/>`);
  const short = duration => duration < .99;
  for (const note of notes) {
    const { x, duration } = note;
    if (duration >= 3.99) continue; // 全音符：六线谱上不画符干
    const top = duration >= 1.99 ? stemTop + 12 : stemTop; // 二分音符用短符干
    out.push(`<path d="M${x} ${top}V${stemEnd}" stroke="${INK}" stroke-width=".9"/>`);
    const dotted = [.75, 1.5, 3, .375].some(value => Math.abs(duration - value) < .01);
    if (dotted) out.push(`<circle cx="${x + 4}" cy="${stemEnd - 5}" r="1.3" fill="${INK}"/>`);
  }
  for (let beat = 0; beat < meter; beat++) {
    const group = notes.filter(note => short(note.duration) && note.beat >= beat - 1e-6 && note.beat < beat + 1 - 1e-6);
    if (group.length === 1) {
      const [{ x, duration }] = group;
      const flags = duration <= .26 ? 2 : 1;
      for (let i = 0; i < flags; i++) out.push(`<path d="M${x} ${stemEnd - i * 5}q6 -2 7 -9" fill="none" stroke="${INK}" stroke-width="1.2"/>`);
      continue;
    }
    if (group.length < 2) continue;
    beam(group[0].x, group.at(-1).x, stemEnd);
    // 第二道符杠：相邻两个都是十六分就连起来，落单的十六分画一小截
    group.forEach((note, i) => {
      if (note.duration > .26) return;
      const next = group[i + 1];
      if (next && next.duration <= .26) beam(note.x, next.x, stemEnd - 5);
      else if (!(group[i - 1]?.duration <= .26)) beam(i ? note.x - 6 : note.x, i ? note.x : note.x + 6, stemEnd - 5);
    });
  }
  return out.join('');
}

export function melodyScore({ length, events, chords }, meter = 4) {
  const barWidth = 210;
  const left = 36;
  const width = left + 4 * barWidth;
  const top = chords ? 60 : 24;
  const tabBottom = top + 5 * STRING_GAP;
  const stemTop = tabBottom + 5;
  const stemEnd = tabBottom + 27;
  const height = stemEnd + 6;
  const svgBars = [];
  const images = {};
  const positioned = [];
  for (let first = 0; first < length / meter; first += 4) {
    const count = Math.min(4, length / meter - first);
    const file = `row-${first}.svg`;
    const end = left + count * barWidth;
    const lines = Array.from({ length: 6 }, (_, i) =>
      `<path d="M${left} ${top + i * STRING_GAP}H${end}" stroke="${LINE}"/>`);
    const parts = [`<text x="${left - 26}" y="${top + 29}" fill="${INK}" font-family="Arial,sans-serif" font-size="11">TAB</text>`];
    for (let i = 0; i < count; i++) {
      const bar = first + i;
      const start = left + i * barWidth;
      svgBars.push([file, start, start + barWidth, width, height, top - 4, [], height]);
      parts.push(`<path d="M${start} ${top}V${tabBottom}" stroke="${INK}" stroke-width=".9"/><text x="${start + 3}" y="${top - 6}" fill="${INK}" fill-opacity=".5" font-family="Arial,sans-serif" font-size="9">${bar + 1}</text>`);
      if (chords?.[bar]) parts.push(chordDiagram(chords[bar], start + 68));
      const inBar = [];
      for (const event of events.filter(note => Math.floor(note.at / meter) === bar)) {
        const beat = event.at - bar * meter;
        const x = start + 16 + beat * (barWidth - 30) / meter;
        positioned.push({ ...event, x });
        inBar.push({ x, beat, duration: event.duration });
        // 指弹版一个时刻有几根弦同时弹（旋律 + 低音 / 修饰），逐根画出品位；数字底下垫纸色，把弦线断开
        for (const { string, fret } of event.parts ?? [event]) {
          const y = top + (string - 1) * STRING_GAP;
          const w = String(fret).length > 1 ? 14 : 8;
          parts.push(`<rect x="${x - w / 2}" y="${y - 5}" width="${w}" height="10" fill="${PAPER}"/><text x="${x}" y="${y + 4}" text-anchor="middle" fill="${INK}" font-family="Arial,sans-serif" font-size="11.5">${fret}</text>`);
        }
      }
      parts.push(rhythm(inBar, meter, stemTop, stemEnd));
    }
    parts.push(`<path d="M${end} ${top}V${tabBottom}" stroke="${INK}" stroke-width=".9"/>`);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${lines.join('')}${parts.join('')}</svg>`;
    images[file] = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  }
  return { length, meter, events: positioned, svgBars, images, chords };
}
