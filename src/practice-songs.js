// 每小节为和弦名、旋律。数字为 MIDI 音高，冒号后的时值以四分音符为单位。
import { chordShapes, melodyScore } from './melody-score.js';

const snow = 'G 59:2 62|D 69:3|G 67:2 62|C 60:3';
const tender = 'C 55 60 59 60|D 62 57 62:2|G 60 59 57 59|C 60:4';
const bells = 'G 59 59 59:2|G 59 59 59:2|G 59 62 55 57|G 59:4';
const love = 'C 60:3|Em 67:3|Am 62 60:2|Am 60:3|F 62:2 64|C 65:3';
const songs = [
  { id:'edelweiss', title:'雪绒花', artist:'音乐之声', key:'G', bpm:68, meter:3, tier:1,
    url:'https://pianoletternotes.blogspot.com/2018/04/edelweiss-by-richard-rodgers.html',
    line:snow+'|G 59 59 59|C 60 62 64|D 62:3|D 62:3|'+snow+'|G 62 62 62|D 64 66 67|G 67:3|G 67:3' },
  { id:'love-me-tender', title:'Love Me Tender', artist:'Elvis Presley', key:'C', bpm:66, tier:1,
    url:'https://noobnotes.net/love-me-tender-elvis-presley/',
    line:tender + '|' + tender + '|C 64 64 64 64|Em 64 64 64:2|Am 64 62 60 62|A7 64:4|C 64 64 65 64|D 62 69 62:2|G 60 59 57 59|C 60:4' },
  { id:'bells-chorus', title:'铃儿响叮当', artist:'詹姆斯·皮尔彭特', key:'G', bpm:86, tier:1, existing:'jingle-bells',
    line:bells+'|C 60 60 60 60|G 60 59 59 59:.5 59:.5|D 59 57 57 59|D 57:2 62:2|'+bells+'|C 60 60 60 60|G 60 59 59 59:.5 59:.5|D 62 62 60 57|G 55:4' },
  { id:'little-bee', title:'小蜜蜂', artist:'德国民歌', key:'C', bpm:84, tier:1,
    line:'C 67 64 64:2|G 65 62 62:2|C 60 62 64 65|G 67 67 67:2|C 67 64 64:2|G 65 62 62:2|C 60 64 67 67|C 60:4|G 62 62 62 62|G 62 64 65:2|C 64 64 64 64|C 64 65 67:2|C 67 64 64:2|G 65 62 62:2|C 60 64 67 67|C 60:4' },
  { id:'falling-in-love', title:"Can't Help Falling in Love", artist:'Elvis Presley', key:'C', bpm:72, meter:3, tier:2,
    url:'https://noobnotes.net/cant-help-falling-in-love-elvis-presley/',
    line:love+'|G 64:2 62|G 62:3|F 55:2 57|G 59:3|Am 60:3|F 62:2 64|C 65:2 64|G 62:3|C 60:3|C 60:3' },
];

const tuning = [64,59,55,50,45,40];
function makeScore(song, stage) {
  const meter = song.meter ?? 4;
  const bars = song.line.split('|');
  const events = [], chords = [];
  bars.forEach((bar, index) => {
    const [symbol, ...tokens] = bar.split(' ');
    const shape = chordShapes[symbol];
    chords.push(symbol);
    const bass = 6 - shape.findIndex(f => f >= 0);
    const tone = string => ({ string, fret:shape[6 - string] });
    let beat = 0;
    const lead = new Map();
    for (const token of tokens) {
      const [midi, length = 1] = token.split(':').map(Number);
      const string = tuning.findIndex(n => n <= midi) + 1;
      lead.set(beat, { string, fret:midi - tuning[string - 1] });
      beat += length;
    }
    if (beat !== meter) throw new Error(song.id + ' 小节拍数错误 ' + (index+1));
    let held;
    for (let i = 0; i < meter * 2; i++) {
      const parts = [];
      const note = lead.get(i / 2);
      if (note) {
        held = note.string;
        parts.push(note);
      }
      if (stage) {
        if (!i) parts.push(tone(bass));
        else if (stage === 2 && !(index === bars.length - 1 && !note)) {
          const lower = i === 4 ? bass - 1 : i % 2 ? held + 1 : held + 2;
          if (lower > held && lower <= bass && (!note || i === 4)) parts.push(tone(lower));
        }
      }
      if (!parts.length) continue;
      const frets = Array(6).fill(null);
      const notes = parts.map(({ string, fret }) => {
        frets[string-1] = fret;
        return tuning[string-1] + fret;
      });
      events.push({ at:index*meter+i/2, ...parts[0], notes, parts, frets, letRing:true });
    }
  });
  const length = bars.length * meter;
  events.forEach((e,i) => { e.duration = (events[i+1]?.at ?? length) - e.at; });
  return { ...melodyScore({ length, events, chords, beatGroups:true },meter), guitar:true };
}

export const practiceSongs = [];
export const practiceScores = {};
for (const song of songs) {
  const { id, title, artist, key, bpm, tier, url } = song;
  const skills = ['单音旋律','旋律与根音','旋律、低音与内声'];
  for (let stage = 0; stage < (song.existing ? 2 : 3); stage++) {
    const version = ['简单','中级','困难'][stage];
    const scoreId = id + ['-easy','-mid','-hard'][stage];
    const name = title + ' · ' + version + '指弹';
    const section = id === 'bells-chorus' ? '副歌' : '主题';
    practiceSongs.push({ id:scoreId, title:name, artist, key, bpm, url, tier:[tier,4,7][stage],
      version, work:title, skill:section + ' · ' + skills[stage], track:'finger', playable:true });
    practiceScores[scoreId] = { title:name, hints:['显示六线谱','隐藏六线谱'], levels:[[skills[stage],makeScore(song,stage)]] };
  }
}
