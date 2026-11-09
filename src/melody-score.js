// Render the beginner arrangements as complete six-line scores, using the
// same events for the printed notes, playback and the moving cursor.
const chordShapes = { D: [-1, -1, 0, 2, 3, 2], G: [3, 2, 0, 0, 0, 3], A: [-1, 0, 2, 2, 2, 0] };

function chordDiagram(name, x) {
  const shape = chordShapes[name];
  if (!shape) return '';
  const strings = shape.map((fret, i) => {
    const offset = i * 7;
    const marker = fret > 0
      ? `<circle cx="${offset}" cy="${20 + (fret - .5) * 7}" r="2.7" fill="#eee"/>`
      : `<text x="${offset}" y="17" text-anchor="middle" fill="#eee" font-size="9">${fret === 0 ? '○' : '×'}</text>`;
    return `<path d="M${offset} 20v21" stroke="#aaa"/>${marker}`;
  });
  const frets = Array.from({ length: 4 }, (_, i) => `<path d="M0 ${20 + i * 7}h35" stroke="#aaa"/>`);
  return `<g transform="translate(${x} 2)"><text x="17" y="8" text-anchor="middle" fill="#eee" font-size="11">${name}</text>${frets.join('')}${strings.join('')}</g>`;
}

export function melodyScore({ length, events, chords }, meter = 4) {
  const barWidth = 180;
  const left = 36;
  const width = left + 4 * barWidth;
  const top = chords ? 60 : 24;
  const height = top + 76;
  const svgBars = [];
  const images = {};
  const positioned = [];
  for (let first = 0; first < length / meter; first += 4) {
    const count = Math.min(4, length / meter - first);
    const file = `row-${first}.svg`;
    const end = left + count * barWidth;
    const lines = Array.from({ length: 6 }, (_, i) =>
      `<path d="M${left} ${top + i * 10}H${end}" stroke="#aaa"/>`);
    const parts = [];
    for (let i = 0; i < count; i++) {
      const bar = first + i;
      const start = left + i * barWidth;
      svgBars.push([file, start, start + barWidth, width, height, top - 4, []]);
      parts.push(`<path d="M${start} ${top}v50" stroke="#aaa"/><text x="${start + 5}" y="15" fill="#eee" font-size="11">${bar + 1}</text>`);
      if (chords?.[bar]) parts.push(chordDiagram(chords[bar], start + 68));
      for (let beat = 0; beat < meter; beat++) {
        const x = start + 16 + beat * (barWidth - 30) / meter;
        parts.push(`<path d="M${x} ${top}v50" stroke="#777" stroke-dasharray="2 3"/><text x="${x}" y="${top + 68}" text-anchor="middle" fill="#ccc" font-size="10">${beat + 1}</text>`);
      }
      for (const event of events.filter(note => Math.floor(note.at / meter) === bar)) {
        const x = start + 16 + (event.at % meter) * (barWidth - 30) / meter;
        const y = top + (event.string - 1) * 10;
        positioned.push({ ...event, x });
        const durationWidth = event.duration * (barWidth - 30) / meter;
        parts.push(`<path d="M${x} ${top + 55}h${Math.max(2, durationWidth - 2)}" stroke="#ddd" stroke-width="2"/>`);
        parts.push(`<rect x="${x - 7}" y="${y - 6}" width="14" height="12" fill="#191919"/><text x="${x}" y="${y + 4}" text-anchor="middle" fill="white" font-family="monospace" font-size="13">${event.fret}</text>`);
      }
    }
    parts.push(`<path d="M${end} ${top}v50" stroke="#aaa"/>`);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${lines.join('')}${parts.join('')}</svg>`;
    images[file] = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  }
  return { length, meter, events: positioned, svgBars, images, chords };
}
