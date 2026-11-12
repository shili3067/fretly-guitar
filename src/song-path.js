// 曲目需要先学哪些课：根据谱面实际用到的技术推导，新加的曲谱也会自动有。
const BASE = ['hold', 'tuning', 'strings', 'first-pluck', 'first-note', 'first-fingers', 'note-names', 'note-value', 'open', 'pulse'];
const CHORD_BASICS = ['first-chord', 'chord-build', 'chord-grip', 'chord-switch'];
const EXTRA = {
  'cong-cong': ['barre'], 'por-una-cabeza': ['articulation'], 'city-of-stars': ['barre', 'sevenths'],
  'city-of-stars-swing': ['black-music'], 'end-of-world-dadgad': ['alt-tuning'],
};

/** 从谱面数据里识别技术特征（纯函数） */
export function songFeatures(song, score) {
  const events = score.events.filter(event => event.notes?.length);
  const count = events.length || 1;
  const notes = events.flatMap(event => event.notes);
  const frets = events.flatMap(event => (event.frets ?? []).filter(fret => fret !== null && fret !== undefined));
  const meter = score.meter ?? 4;
  const same = (value, target) => Math.abs(value - target) < .01;
  return {
    meter,
    pickup: events.length > 0 && events[0].at > 0 && events[0].at < meter * 2 && events[0].at % meter !== 0,
    chordShare: events.filter(event => event.notes.length > 1).length / count,
    triplets: events.some(event => [1 / 3, 2 / 3, 1 / 6].some(value => same(event.duration, value))),
    sixteenthShare: events.filter(event => event.duration <= .26).length / count,
    syncopated: events.some(event => same(event.at % 1, .5) && event.duration >= 1),
    legato: events.some(event => event.legato),
    letRing: events.some(event => event.letRing),
    strummed: events.some(event => event.arrow),
    high: notes.length ? Math.max(...notes) >= 76 || Math.max(0, ...frets) >= 9 : false,
  };
}

/** 按课程顺序返回这首歌要学的课 id */
export function songLessons(song, score, order) {
  const f = songFeatures(song, score);
  const need = new Set(BASE);
  if (f.pickup) need.add('pickup');
  if (f.meter === 6 || f.triplets) need.add('triplet');
  if (f.sixteenthShare >= .1) need.add('sixteenth');
  if (f.syncopated) need.add('syncopation');
  if (f.legato || f.letRing) need.add('score-marks');
  if (f.legato) need.add('legato');
  if (f.high) { need.add('fretboard'); need.add('position2'); }
  if (song.capo) need.add('capo');
  if (song.tuning) need.add('alt-tuning');
  const chords = f.chordShare > 0 || song.track !== 'finger';
  if (song.track === 'finger' && f.chordShare === 0) need.add('first-tune');
  if (chords) for (const id of CHORD_BASICS) need.add(id);
  if (song.track === 'finger' && chords) for (const id of ['fingerstyle', 'arpeggio', 'melody', 'bass']) need.add(id);
  if (song.track === 'sing') for (const id of ['spoken-rhythm', 'strum-groove', 'arpeggio']) need.add(id);
  if (song.track === 'strum' || f.strummed) for (const id of ['spoken-rhythm', 'strum-groove', 'palm-mute']) need.add(id);
  if (song.tier >= 6 || song.course === 'barre') need.add('barre');
  // 高把位的课只看谱面是否真的用到（上面的 f.high），不按星级硬加
  if (song.tier >= 7) { need.add('performance'); need.add('emotion'); }
  for (const id of EXTRA[song.id] ?? []) need.add(id);
  return order.filter(id => need.has(id));
}
