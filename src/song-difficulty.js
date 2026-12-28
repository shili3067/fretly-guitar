import { assignStrings } from './guitar-voice.js';

const tuning = [64, 59, 55, 50, 45, 40];
export const difficultyLabels = { rhythm: '节奏', harmony: '和弦与指型', speed: '速度', technique: '演奏技巧' };

function percentile(values, fraction) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor((sorted.length - 1) * fraction)] ?? 0;
}

function positions(event, capo) {
  if (event.parts) return event.parts;
  if (event.notes.length === 1 && event.string && Number.isFinite(event.fret)) return [event];
  // 导入谱缺指法时，用可弹弦位估计。按谱面品位计算，变调夹不扩大指距。
  const relative = event.notes.map(midi => midi - capo);
  return [...assignStrings(relative, event.frets)].map(([midi, string]) => ({
    string: string + 1, fret: midi - tuning[string],
  })).filter(part => part.fret >= 0);
}

export function rateSong(song, score, shapes) {
  if (!score) return null;
  const events = score.events.filter(e => e.notes?.length || e.arrow);
  const capo = song.capo ?? 0;
  const step = score.clickStep ?? 1;
  const bpm = song.sourceBpm ?? song.bpm;
  const gaps = [];
  const spans = [];
  const widths = [];
  const shifts = [];
  let offbeats = 0;
  let ornaments = 0;
  let simultaneous = 0;
  let previousPosition;
  for (const [index, event] of events.entries()) {
    const gap = events[index + 1]?.at - event.at;
    if (gap > 0) gaps.push(gap);
    const beat = event.at / step;
    if (Math.abs(beat - Math.round(beat)) > .01) offbeats++;
    if (event.legato?.length || event.legato === true || event.bends?.length ||
        event.vibrato || event.harmonic || event.arrow === '×') ornaments++;
    const parts = event.notes?.length ? positions(event, capo) : [];
    const frets = parts.map(p => p.fret).filter(f => f > 0);
    if (frets.length) {
      const low = Math.min(...frets);
      spans.push(Math.max(...frets) - low);
      if (previousPosition !== undefined) shifts.push(Math.abs(low - previousPosition));
      previousPosition = low;
    }
    widths.push(parts.length);
    if (parts.length > 1) simultaneous++;
  }

  const symbols = (score.chords ?? []).flat().filter(Boolean);
  const barre = symbols.some(symbol => shapes[symbol]?.barre);
  const density = percentile(gaps, .15);
  const offbeatRate = offbeats / Math.max(1, events.length);
  const width = percentile(widths, .85);
  const stretch = percentile(spans, .85);
  const shift = percentile(shifts, .85);
  const reach = Math.max(stretch, shift);
  const complexChords = symbols.filter(symbol => /maj9|13|7[b♭]|dim7/.test(symbol)).length;
  const frequentPinch = simultaneous / Math.max(1, events.length) >= .38;
  const denseHarmony = complexChords >= 3 && complexChords >= symbols.length / 3;
  const movingBass = symbols.filter(symbol => symbol.includes('/')).length >= 3;
  const layeredHarmony = width >= 3 || movingBass || denseHarmony || frequentPinch;
  const rapidRate = bpm && density ? bpm / (60 * density) : 0;

  const rhythm = density < .34 && density > 0 ? 3 : offbeatRate > .25 ? 2 : offbeats ? 1 : 0;
  const harmony = width >= 4 || (barre && width >= 3) || (denseHarmony && width >= 3) ? 3 :
    layeredHarmony || stretch >= 3 || barre ? 2 : simultaneous ? 1 : 0;
  const speed = rapidRate >= 5 ? 3 : rapidRate >= 3.2 ? 2 : rapidRate >= 2 ? 1 : 0;
  const technique = reach >= 5 || (ornaments >= 4 && ornaments / events.length > .15) ? 3 :
    reach >= 4 || ornaments >= 3 ? 2 : reach >= 3 || ornaments || simultaneous ? 1 : 0;
  const tier = Math.min(10, 1 + Math.round(rhythm + harmony + speed * .85 + technique));
  return { tier, rhythm, harmony, speed, technique, bpm, estimatedFingering: events.some(e => e.notes?.length && !e.parts && !e.frets && !e.string) };
}
