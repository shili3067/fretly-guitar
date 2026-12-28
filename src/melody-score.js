// Render the beginner arrangements as complete six-line scores, using the
// same events for the printed notes, playback and the moving cursor.
// 画法对齐导入的曲谱：浅灰弦线、黑色品位数字、谱下符干和符杠表示时值。
export const chordShapes = {
  'C#m/G#': [4, -1, 6, 6, 5, 4],
  Cmaj9: [-1, 3, 2, 4, 3, -1], G13: [3, -1, 3, 4, 5, -1],
  Dm7b5: [-1, 5, 6, 5, 6, -1], Bdim7: [-1, 2, 3, 1, 3, -1],
  E7b9: [0, -1, 6, 7, 6, -1], Fadd9: [-1, -1, 3, 2, 1, 3],
  'Am/G': [3, -1, 2, 2, 1, 0], 'Em/B': [-1, 2, 2, 0, 0, 0],
  C: [-1, 3, 2, 0, 1, 0], 'C/E': [0, 3, 2, 0, 1, 0], 'G/B': [-1, 2, 0, 0, 0, 3],
  Am7: [-1, 0, 2, 0, 1, 0], Am: [-1, 0, 2, 2, 1, 0], Dm7: [-1, -1, 0, 2, 1, 1], Fmaj7: [-1, -1, 3, 2, 1, 0], F: [1, 3, 3, 2, 1, 1], Dm: [-1, -1, 0, 2, 3, 1],
  E: [0, 2, 2, 1, 0, 0], 'E/G#': [4, -1, 2, 4, 0, 0], 'A/E': [0, 0, 2, 2, 2, 0],
  'A7/E': [0, 0, 2, 0, 2, 0], 'D/F#': [2, -1, 0, 2, 3, 2], 'C#/F': [1, 4, 3, 1, 2, 1],
  'F#m': [2, 4, 4, 2, 2, 2], 'F#7': [2, 4, 2, 3, 2, 2], 'G#m': [4, 6, 6, 4, 4, 4],
  B: [-1, 2, 4, 4, 4, 2], B7: [-1, 2, 1, 2, 0, 2], 'C#m': [-1, 4, 6, 6, 5, 4],
  D: [-1, -1, 0, 2, 3, 2], Dmaj7: [-1, -1, 0, 2, 2, 2],
  Daug: [-1, -1, 0, 3, 3, 2], D6: [-1, -1, 0, 2, 0, 2],
  G: [3, 2, 0, 0, 0, 3], A: [-1, 0, 2, 2, 2, 0],
  G7: [3, 2, 0, 0, 0, 1], A7: [-1, 0, 2, 0, 2, 0], Asus4: [-1, 0, 2, 2, 3, 0],
  Em: [0, 2, 2, 0, 0, 0], Em7: [0, 2, 2, 0, 3, 0],
  'F#m7': [2, 4, 2, 2, 2, 2], Bm: [-1, 2, 4, 4, 3, 2], Bb: [-1, 1, 3, 3, 3, 1],
};
const INK = '#1a1a1a';
const LINE = '#a5a5a5';
const PAPER = '#faf9f6';
const STRING_GAP = 10;

function chordDiagram(name, x) {
  const shape = chordShapes[name];
  if (!shape) return '';
  const base = Math.max(...shape) > 4 ? Math.min(...shape.filter(f => f > 0)) - 1 : 0;
  const rows = Math.max(3, Math.max(...shape) - base);
  const step = 22 / rows;
  const strings = shape.map((fret, i) => {
    const offset = i * 7;
    const marker = fret > 0
      ? `<circle cy="${20 + (fret - base - .5) * step}" r="2.55" fill="${INK}"/>`
      : fret === 0 ? '<circle cy="15.5" r="1.8" fill="none" stroke-width=".85"/>'
        : '<path d="M-1.8 13.7l3.6 3.6m0 -3.6l-3.6 3.6" stroke-width=".95"/>';
    return `<g transform="translate(${offset} 0)"><path d="M0 20v22" stroke-width=".65"/>${marker}</g>`;
  });
  const frets = Array.from({ length: rows + 1 }, (_, i) => `<path d="M0 ${20 + i * step}h35" stroke-width="${i || base ? .65 : 2}"/>`);
  const label = base ? `<text x="-5" y="26" text-anchor="end" font-family="Arial" font-size="9">${base + 1}</text>` : '';
  return `<g class="chord-diagram" transform="translate(${x} 2)">${label}<text x="17.5" y="10" text-anchor="middle" fill="${INK}" font-family="Georgia,serif" font-weight="bold" font-size="12">${name.replace('#', '♯').replace('Bb', 'B♭')}</text><g stroke="${INK}">${frets.join('')}${strings.join('')}</g></g>`;
}

// 把旋律与拇指合成一条可读的节奏线。遇到反拍，在正拍上画延音，
// 让一拍的两个八分音符共用符杠。只补记谱符号，不生成播放事件。
function beatNotation(notes, meter, xAt, top, stemEnd) {
  const out = [];
  const groups = [];
  const at = beat => notes.find(n => Math.abs(n.beat - beat) < .001);
  const stem = note => top + (note.lowest - 1) * STRING_GAP + 7;
  for (let beat = 0; beat < meter; beat++) {
    if (at(beat + 2 / 3) && at(beat + 4 / 3)) {
      const left = xAt(beat), right = xAt(beat + 4 / 3);
      const mid = (left + right) / 2;
      const y = stemEnd + 6;
      out.push(`<g class="triplet"><path d="M${left} ${y - 4}v4H${mid - 6} M${mid + 6} ${y}H${right}v-4" stroke="${INK}" fill="none"/>
        <text x="${mid}" y="${y + 3}" font-size="11" font-style="italic" text-anchor="middle">3</text></g>`);
      for (let i = 0; i < 3; i++) {
        const note = at(beat + i * 2 / 3);
        groups.push({ x: note.x, beat, duration: 1, stem: stem(note) });
      }
      beat++;
      continue;
    }
    const off = at(beat + .5);
    const on = at(beat);
    if (!on && !off) continue;
    let stemY = on && stem(on);
    const x = xAt(beat);
    if (!on) {
      const prev = notes.findLast(n => n.beat < beat);
      if (!prev) {
        out.push(`<path d="M${x - 3} ${stemEnd - 13}q3 3 6 -1l-4 13" stroke="${INK}" stroke-width="1.4" fill="none"/><circle cx="${x - 3}" cy="${stemEnd - 14}" r="2"/>`);
      } else {
        const y = top + (prev.string - 1) * STRING_GAP;
        stemY = y + 7;
        out.push(`<g class="sustain"><path d="M${prev.x + 4} ${y - 4} Q${(prev.x + x) / 2} ${y - 15} ${x - 4} ${y - 4}" stroke="${INK}" fill="none"/>
          <rect x="${x - 4}" y="${y - 5}" width="8" height="10" fill="${PAPER}"/>
          <text x="${x}" y="${y + 4}" text-anchor="middle" font-family="Arial,sans-serif" font-size="11.5" fill="#737373">${prev.fret}</text></g>`);
      }
    }
    if (stemY) {
      const next = notes.find(n => n.beat > beat + .001);
      // 反拍前已补延音，前一个音只延续到正拍，不能再保留附点。
      const end = next && !Number.isInteger(next.beat) ? Math.floor(next.beat) : next?.beat ?? meter;
      groups.push({ x, beat, duration: off ? .5 : end - beat, stem: stemY });
    }
    if (off) groups.push({ x: off.x, beat: beat + .5, duration: .5, stem: stem(off) });
  }
  return { groups, marks: out.join('') };
}

// 一小节的符干、符杠、符尾和附点。同一拍里的八分 / 十六分音符连成一组。
function rhythm(notes, meter, stemTop, stemEnd, groupSize = 1) {
  const out = [];
  const beam = (x1, x2, y) => out.push(`<path class="beam" d="M${x1 - .4} ${y - 2.4}H${x2 + .4}V${y}H${x1 - .4}Z" fill="${INK}"/>`);
  const short = duration => duration < .99;
  for (const note of notes) {
    const { x, duration } = note;
    if (duration >= 3.99) continue; // 全音符：六线谱上不画符干
    const top = duration >= 1.99 ? stemTop + 12 : note.stem ?? stemTop; // 二分音符用短符干
    out.push(`<path d="M${x} ${top}V${stemEnd}" stroke="${INK}" stroke-width=".9"/>`);
    const dotted = [.75, 1.5, 3, .375].some(value => Math.abs(duration - value) < .01);
    if (dotted) out.push(`<circle cx="${x + 4}" cy="${stemEnd - 5}" r="1.3" fill="${INK}"/>`);
  }
  for (let beat = 0; beat < meter; beat += groupSize) {
    const group = notes.filter(note => short(note.duration) && note.beat >= beat - 1e-6 && note.beat < beat + groupSize - 1e-6);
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

export function melodyScore({ length, events, chords, beatGroups, compound }, meter = 4) {
  const barWidth = 210;
  const left = 36;
  const width = left + 4 * barWidth;
  const top = chords ? 60 : 24;
  const tabBottom = top + 5 * STRING_GAP;
  const stemTop = tabBottom + 5;
  const stemEnd = tabBottom + 27;
  const height = stemEnd + (beatGroups ? 13 : 6);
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
      const symbol = chords?.[bar];
      if (Array.isArray(symbol)) {
        symbol.forEach((name, i) => parts.push(chordDiagram(name, start + 16 + i * (compound ? 3 : 2) * (barWidth - 30) / meter)));
      } else if (symbol) parts.push(chordDiagram(symbol, start + (beatGroups ? 16 : 68)));
      const inBar = [];
      const xAt = beat => start + 16 + beat * (barWidth - 30) / meter;
      for (const event of events.filter(note => Math.floor(note.at / meter) === bar)) {
        const beat = event.at - bar * meter;
        const x = xAt(beat);
        positioned.push({ ...event, x });
        const strings = event.parts ?? [event];
        inBar.push({ x, beat, duration: event.duration, string: event.string, fret: event.fret,
          lowest: Math.max(...strings.map(part => part.string)) });
        // 指弹版一个时刻有几根弦同时弹（旋律 + 低音 / 修饰），逐根画出品位；数字底下垫纸色，把弦线断开
        for (const { string, fret } of strings) {
          const y = top + (string - 1) * STRING_GAP;
          const w = String(fret).length > 1 ? 14 : 8;
          parts.push(`<rect x="${x - w / 2}" y="${y - 5}" width="${w}" height="10" fill="${PAPER}"/><text x="${x}" y="${y + 4}" text-anchor="middle" fill="${INK}" font-family="Arial,sans-serif" font-size="11.5">${fret}</text>`);
        }
      }
      if (beatGroups) {
        const { groups, marks } = beatNotation(inBar, meter, xAt, top, stemEnd);
        parts.push(marks, rhythm(groups, meter, stemTop, stemEnd));
      } else parts.push(rhythm(inBar, meter, stemTop, stemEnd, compound ? 1.5 : 1));
    }
    parts.push(`<path d="M${end} ${top}V${tabBottom}" stroke="${INK}" stroke-width=".9"/>`);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${lines.join('')}${parts.join('')}</svg>`;
    images[file] = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  }
  return { length, meter, events: positioned, svgBars, images, chords };
}
