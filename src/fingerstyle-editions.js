import { chordShapes, melodyScore } from './melody-score.js';

const tuning = [64, 59, 55, 50, 45, 40];
const labels = ['简单', '中级', '困难'];
const skills = ['单音主旋律', '主旋律与根音', '交替低音与内声'];

function leadPosition(midi) {
  const index = tuning.findIndex(open => midi >= open);
  return { string: index + 1, fret: midi - tuning[index], role: 'melody' };
}

function voicing(chord) {
  return chordShapes[chord].flatMap((fret, index) =>
    fret < 0 ? [] : [{ string: 6 - index, fret }]);
}

export function fingerstyleEditions({ id, title, artist, key, meter, bars, tiers, speeds, url, capo = 0, subdivision = 2, section, accompaniment = [], carryLead = false }) {
  const songs = [];
  const scores = {};
  const compound = meter === 6;
  const halfBar = meter / 2;
  const length = bars.length * meter;

  labels.forEach((version, stage) => {
    const scoreId = id + ['-easy', '-mid', '-hard'][stage];
    const name = title + ' · ' + version + '指弹';
    const events = [];
    const chords = [];
    let held;
    for (const [index, [harmony, ...melody]] of bars.entries()) {
      const [first, second] = harmony.split(':');
      chords.push(second ? [first, second] : first);
      if (!carryLead) held = undefined;
      for (const [step, midi] of melody.entries()) {
        const beat = step / subdivision;
        const lead = midi ? leadPosition(midi) : null;
        if (lead) held = lead;

        const parts = lead ? [lead] : [];
        const chord = beat >= halfBar && second ? second : first;
        const [root, alternate, ...inner] = voicing(chord);
        const downbeat = beat === 0 || (second && beat === halfBar);
        // 只用主旋律下方的弦，换声部时不截断正在响的旋律。
        const fits = part => part && (!held || (
          part.string > held.string && (!part.fret || !held.fret || Math.abs(part.fret - held.fret) <= 3)
        ));

        if (stage && downbeat && (index > 0 || lead)) {
          if (fits(root)) parts.push({ ...root, role: 'bass' });
        } else if (stage === 2 && index > 0 && index < bars.length - 1) {
          if (beat === halfBar && fits(alternate)) parts.push({ ...alternate, role: 'bass' });
          if (beat === (compound ? 4.5 : 3) && !lead) {
            const fill = inner.find(fits);
            if (fill) parts.push({ ...fill, role: 'inner' });
          }
        }

        if (!parts.length) continue;
        const frets = Array(6).fill(null);
        const notes = parts.map(({ string, fret }) => {
          frets[string - 1] = fret;
          return tuning[string - 1] + fret + capo;
        });
        events.push({
          at: index * meter + beat, string: parts[0].string, fret: parts[0].fret,
          parts, frets, notes, scoreCapo: capo, letRing: stage > 0,
        });
      }
    }

    // 长音下保留原谱的拨弦脉冲。初级只补空拍，中级保留拍点，困难保留全部分解。
    const pulse = compound ? 1.5 : 1;
    const occupied = new Set(events.map(event => event.at));
    const available = new Map();
    for (const { at, notes } of accompaniment) {
      if (!notes.length || at >= length - meter || occupied.has(at)) continue;
      available.set(at, notes);
      if (stage === 2 || (stage === 1 && at % pulse === 0)) occupied.add(at);
    }
    // 在空档中选距离上一次拨弦不超过一拍的最晚原谱音，保留切分。
    if (available.size && stage < 2) {
      const onsets = [...available.keys()].sort((a, b) => a - b);
      let last = 0;
      for (const next of [...occupied].sort((a, b) => a - b)) {
        while (next - last > pulse) {
          const fill = onsets.findLast(at => at > last && at <= last + pulse);
          if (fill === undefined) break;
          occupied.add(fill);
          last = fill;
        }
        last = next;
      }
    }
    for (const [at, notes] of available) {
      if (!occupied.has(at)) continue;
      const midi = Math.min(...notes);
      const part = { ...leadPosition(midi - capo), role: 'inner' };
      const frets = Array(6).fill(null);
      frets[part.string - 1] = part.fret;
      events.push({ at, string: part.string, fret: part.fret, notes: [midi],
        frets, parts: [part], scoreCapo: capo, letRing: true });
    }
    events.sort((a, b) => a.at - b.at);
    events.forEach((event, index) => {
      const barEnd = (Math.floor(event.at / meter) + 1) * meter;
      event.duration = Math.min(events[index + 1]?.at ?? length, barEnd) - event.at;
    });
    const score = melodyScore({
      length, events, chords: stage ? chords : undefined, compound,
    }, meter);
    const meterLabel = compound ? '12/8' : '4/4';
    songs.push({
      id: scoreId, work: title, title: name, artist, key, version, tier: tiers[stage],
      bpm: speeds[stage], url, capo, track: 'finger', playable: true,
      skill: [section, skills[stage]].filter(Boolean).join(' · ') + ' · ' + bars.length + ' 小节 · ' + meterLabel,
    });
    scores[scoreId] = {
      title: name, hints: ['显示六线谱', '隐藏六线谱'],
      levels: [[skills[stage], { ...score, guitar: true, clickStep: compound ? 1.5 : 1 }]],
    };
  });
  return { songs, scores };
}
