import { fingerstyleEditions } from './fingerstyle-editions.js';

// 《做一半的梦》开头六小节取自吉他世界公开简谱预览（q94784）。按 A 指法记谱，夹 2 品实响 B 调。
const halfDream = [
  ['A',      61,0,0,59, 61,0,0,59, 61,0,0,64, 61,59,57,54],
  ['C#m/G#', 61,0,0,59, 61,0,59,0, 61,0,0,0, 0,0,61,64],
  ['F#m',    69,68,61,59, 57,0,64,0, 0,0,0,0, 0,0,0,64],
  ['A',      61,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0],
  ['A',      61,0,0,0, 61,59,64,61, 61,0,0,0, 59,0,0,0],
  ['C#m/G#', 61,0,0,0, 0,59,64,0, 64,0,0,69, 68,69,71,0],
];

// 按钢琴谱右手旋律和左手低音整理成每小节 16 格。编码减去变调夹，
// 以及整条主旋律下移一个八度后的 MIDI 音高从 33 起算。
const houseLead = [
  'j-j-j-e---q-q-v-', 'v-q-q-n-n-l-n-l-', 'n-l---e-j-e-j-j-', 'e-l-----l---j---',
  'j-j-j-l-----q-v-', 'v-q-q-v-v-q-v-x-', 'x-----j-----e---', '--l-----l---j---',
  'j-j-j-e-e-q-q-v-', 'v-q-q---n-l-n-l-', 'n-----l-n-----l-', 'l-----j---------',
  'j-----e---q-q-v-', 'v-q-v-x-x---q---', '------l-------j-', '------l-----v---',
  '----j-l-l-----j-', 'j-l-l---l---j-j-', 'q---q-q-q---j-j-', '--j---l-l---j---',
  '----------j-j-j-', 'q---q-q-q---j-j-', '--g---------j---', 'q---q-q-q---j---',
  '----j-l-l-----j-', 'j-l-l---l---j-j-', 'q---q-q-q---j-s-', '--q---n-l---jl--',
  'j---------j-j-l-', 'n-----j-j---j---', '----e---9---7---', '9---7---e-e---e-',
  '--7-e---e-e---e-', '--7-e---e-e---e-', '--7-e---e-e-e-g-', 'g---e---7-e---e-',
  '--7-j---j-j---j-', '--7-j---j-j---j-', '--7-j---j-j-j-l-', 'l---e---n-q-n-l-',
  'l-----l-----j---', '--------n-l-l-j-', 'l-----l-----l---', '----j-j-n-q-n-l-',
  'l---l---j-----j-', '--e-j-----j---j-', '--e-j---e-j---j-', '--e-j-----e-j-l-',
];
const houseChords = [
  'A B C#m E', 'A B C#m E', 'A B C#m E', 'A E B B',
  'A B C#m C#m', 'A E F#m F#m', 'A B C#m C#m', 'F#m E A A',
  'A E C#m B', 'A E C#m B', 'A E C#m B', 'A E C#m B',
].join(' ').split(' ');
const stayAtYourHouse = houseLead.map((row, bar) => [
  houseChords[bar], ...Array.from(row, token => token === '-' ? 0 : parseInt(token, 36) + 33),
]);

const halfDreamEditions = fingerstyleEditions({
  id: 'half-dream', title: '做一半的梦', artist: '椅子乐团',
  key: 'B', capo: 2, subdivision: 4, meter: 4, bars: halfDream,
  tiers: [3, 5, 7], speeds: [66, 78, 92], section: '主歌开头节选',
  url: 'https://www.songsterr.com/a/wsa/the-chairs-vocal-tab-s4409667',
});
const stayAtYourHouseEditions = fingerstyleEditions({
  id: 'stay-at-your-house', title: 'I Really Want to Stay at Your House', artist: 'Rosa Walton',
  key: 'G♭', capo: 2, subdivision: 4, meter: 4, bars: stayAtYourHouse,
  tiers: [3, 5, 7], speeds: [64, 76, 90], section: '主歌、副歌与尾段',
  url: 'https://pianoletternotes.blogspot.com/2022/09/i-really-want-to-stay-at-your-house.html',
});

export const themeSongs = [...halfDreamEditions.songs, ...stayAtYourHouseEditions.songs];
export const themeScores = { ...halfDreamEditions.scores, ...stayAtYourHouseEditions.scores };
