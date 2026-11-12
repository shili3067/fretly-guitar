// 用户提供的《红河谷》女声版。D 调指法，Capo 2，4/4。
// 前奏依六线谱定位，之后按简谱录唱腔，配弦品用于单音跟练。
const positions = {
  '1': [2, 3, 3, 62], '2': [1, 0, 0, 64], '3': [1, 2, 1, 66],
  '4': [1, 3, 2, 67], '5': [1, 5, 4, 69],
  low5: [3, 2, 1, 57], low6: [3, 4, 3, 59], flat6: [3, 3, 2, 58],
  low7: [2, 2, 1, 61],
};
const pickup = [[null, 3], ['5', .5], ['4', .5]];
const introA = [['3', 1], ['3', .5], ['2', .5], ['1', 1], ['2', .75], ['3', .25]];
const introB = [['5', .5], ['4', 2], [null, .5], ['low6', .5], ['flat6', .5]];
const introC = [['low5', 1], ['low7', .5], ['1', .5], ['2', .75], ['3', .25], ['2', 1]];
const introD = [['1', 3], ['low5', .5], ['1', .5]];
const verseA = [['3', 1], ['3', .5], ['3', .5], ['3', 1], ['2', .5], ['3', .5]];
const verseA2 = [['3', 1], ['3', 1], ['3', 1], ['2', .5], ['3', .5]];
const verseB = [['2', .5], ['1', 2], [null, .5], ['low5', .5], ['1', .5]];
const verseC = [['3', 1], ['1', .5], ['3', .5], ['5', .75], ['5', .25], ['4', .5], ['3', .5]];
const verseD = [['2', 3], ['5', .5], ['4', .5]];
const refrainA = [['3', 1], ['3', .5], ['2', .5], ['1', 1], ['2', .5], ['3', .5]];
const refrainC = [['low5', 1], ['low7', .5], ['1', .5], ['2', .75], ['2', .25], ['3', .5], ['2', .5]];
const intro = [introA, introB, introC, introD];
const refrain = [refrainA, introB, refrainC, introD];
const verse = [verseA, verseB, verseC, verseD, ...refrain, verseA, verseB, verseC, verseD, ...refrain,
  verseA2, verseB, verseC, verseD, refrainA, introB, refrainC];
const bars = [pickup, ...intro, ...verse, [['1', 3], ['5', .5], ['4', .5]],
  ...intro, ...verse, [['1', 3], ['5', .5], ['4', .5]], refrainA, introB, refrainC];

const introChords = ['D', 'G', 'A', 'D'];
const verseChords = ['D', 'D', 'D', 'A', ...introChords, 'D', 'D', 'D', 'A', ...introChords,
  'D', 'D', 'D', 'A', 'D', 'G', 'A'];

export const redRiver = {
  chords: [null, ...introChords, ...verseChords, 'D', ...introChords, ...verseChords, 'D', 'D', 'G', 'A'],
  length: bars.length * 4,
  events: bars.flatMap((bar, index) => {
    let at = index * 4;
    return bar.flatMap(([degree, duration]) => {
      const start = at;
      at += duration;
      if (!degree) return [];
      const [string, fret, finger, writtenMidi] = positions[degree];
      return [{ at: start, duration, string, fret, finger, writtenMidi, notes: [writtenMidi + 2] }];
    });
  }),
};

// 入门指弹版：同一条旋律，拇指在每小节第 1、3 拍弹和弦根音，
// 旋律长音还在响的第 2、4 拍补一个和弦内音。全部是站内编配，记谱同上（D 指法，实际音高 +2）。
const BASS = { D: [4, 0, 0, 50], A: [5, 0, 0, 45], G: [6, 3, 2, 43] };
const FILL = { D: [3, 2, 1, 57], A: [3, 2, 1, 57], G: [3, 0, 0, 55] };
const voice = ([string, fret, finger, writtenMidi], role) => ({ string, fret, finger, writtenMidi, role });

export const redRiverFingerstyle = (() => {
  const melody = redRiver.events.map(event => ({ ...event, role: 'melody' }));
  // 某一时刻正在响的旋律音（起音 ≤ t < 结束）
  const soundingAt = at => melody.find(note => note.at <= at + 1e-6 && at < note.at + note.duration - 1e-6);
  const startsAt = at => melody.find(note => Math.abs(note.at - at) < 1e-6);
  const extra = [];
  redRiver.chords.forEach((chord, bar) => {
    if (!chord) return;
    for (const beat of [0, 1, 2, 3]) {
      const at = bar * 4 + beat;
      const tone = beat % 2 === 0 ? BASS[chord] : FILL[chord];
      const role = beat % 2 === 0 ? 'bass' : 'fill';
      const held = soundingAt(at);
      // 修饰音只放在旋律长音里，不和旋律同时起音，也不占旋律正在用的那根弦
      if (role === 'fill' && (!held || startsAt(at))) continue;
      if (held && held.string === tone[0]) continue;
      extra.push({ at, duration: 2 - (beat % 2), ...voice(tone, role) });
    }
  });
  const times = [...new Set([...melody, ...extra].map(note => note.at))].sort((a, b) => a - b);
  const events = times.map(at => {
    const here = [...melody, ...extra].filter(note => Math.abs(note.at - at) < 1e-6)
      .sort((a, b) => (a.role === 'melody' ? -1 : 1) - (b.role === 'melody' ? -1 : 1));
    const [lead] = here;
    return {
      at, duration: lead.duration, string: lead.string, fret: lead.fret, finger: lead.finger, writtenMidi: lead.writtenMidi,
      parts: here.map(({ string, fret, role }) => ({ string, fret, role })),
      notes: here.map(note => note.writtenMidi + 2), letRing: true,
    };
  });
  return { chords: redRiver.chords, length: redRiver.length, events };
})();
