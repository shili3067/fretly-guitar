// 必修课卡片：一页只讲一件事，只需要左右翻页。
// big 大字（一句话）、small 补一句、visual 图、sound 进入这页自动播放、quiz 点选题。
import { moreCards } from './study-cards-more.js';
import { basicCards } from './study-basics.js';

const steps = [0, 1, 2, 3];
const CHORD_NOTES = { C: [48, 55, 60, 64], G: [43, 50, 55, 59], Am: [45, 52, 57, 60], F: [41, 53, 57, 60] };
const progression = names => ({
  notes: names.map(name => CHORD_NOTES[name]),
  beats: names.map((_, i) => i * 2),
  lengths: names.map(() => 1.8),
});

export const studyCards = {
  ...basicCards,
  ...moreCards,
  pulse: [
    { big: '音乐里有一个一直在走的“一、二、三、四”', small: '它叫拍子，就像心跳。', sound: { hits: steps },
      visual: { seats: ['1', '2', '3', '4'] } },
    { big: '用脚跟着踩', small: '听到一声，踩一下。', sound: { hits: [0, 1, 2, 3, 4, 5, 6, 7] },
      visual: { seats: ['踩', '踩', '踩', '踩'] } },
    { big: '每踩一下，右手往下扫一次', small: '脚和手一起落下。', sound: { hits: steps },
      visual: { seats: ['↓', '↓', '↓', '↓'] } },
    { big: '想弹得密一点？手抬起来时也扫一下', small: '脚踩下去时往下扫，脚抬起来时往上扫。', sound: { hits: [0, .5, 1, 1.5, 2, 2.5, 3, 3.5] },
      visual: { seats: ['↓', '↑', '↓', '↑', '↓', '↑', '↓', '↑'] } },
    { big: '不想出声时，手也别停', small: '手像钟摆一样一直摆，只是不碰弦。手一停，拍子就乱了。' },
    { label: '试一试', big: '左手捂住琴弦，跟着声音往下扫 4 下', small: '不用按和弦，只听“嚓嚓”声。', sound: { hits: steps } },
    { quiz: { q: '这一下不想出声，右手应该？', options: ['继续摆，只是不碰弦', '停下来等下一拍'], answer: 0, why: '手一直摆，下一拍才能准时落下。' } },
  ],
  'spoken-rhythm': [
    { big: '节奏记不住？先用嘴念', small: '嘴会念了，手就容易跟上。' },
    { big: '跟着念：倒车请注意', small: '一个字对应一声。', sound: { hits: [0, .5, 1, 1.25, 1.5] },
      visual: { seats: ['倒', '车', '请', '注', '意'] } },
    { big: '“请注”两个字要念得快', small: '这两个字挤在一起，其他字慢一点。', sound: { hits: [1, 1.25] },
      visual: { seats: ['倒', '车', '请', '注', '意'], on: [2, 3] } },
    { big: '念熟以后，每个字扫一下', small: '字变成了扫弦，节奏就出来了。', sound: { hits: [0, .5, 1, 1.25, 1.5] },
      visual: { seats: ['↓', '↓', '↓', '↑', '↓'] } },
    { label: '试一试', big: '捂住琴弦，边念边扫“倒车请注意”', small: '慢慢来，念对最重要。', sound: { hits: [0, .5, 1, 1.25, 1.5] } },
    { quiz: { q: '“倒车请注意”哪两个字最快？', options: ['倒、车', '请、注', '注、意'], answer: 1, why: '“请注”挤在一起，所以最快。' } },
  ],
  open: [
    { big: '六线谱告诉你：弹哪根弦，按第几格', small: '不用认五线谱，看数字就行。', visual: { tab: [] } },
    { big: '六条线就是六根弦', small: '最上面的线，是最细的那根弦。', visual: { tab: [], lit: 0 } },
    { big: '数字就是按第几格', small: '这里的 3：按最细的弦，第 3 格。', visual: { tab: [[0, 3]], lit: 0 }, sound: { notes: [[67]], lengths: [1.5] } },
    { big: '0 就是不按，直接弹', small: '这根弦叫“空弦”。', visual: { tab: [[0, 0]], lit: 0 }, sound: { notes: [[64]], lengths: [1.5] } },
    { big: '和弦图：把吉他竖起来看', small: '竖线是弦，横线是格，圆点是手指按的地方。', visual: { chord: 'C' } },
    { big: '○ 这根弦要弹，× 这根弦别弹', small: '看图最上面一排的记号。', visual: { chord: 'C' } },
    { label: '试一试', big: '按住 C 和弦，一根一根弹', small: '从第 5 弦开始，每根都要响。', visual: { chord: 'C' },
      sound: { notes: [[48], [52], [55], [60], [64]], lengths: [.9, .9, .9, .9, 1.5] } },
    { quiz: { q: '六线谱上写着 0，是什么意思？', options: ['不按，直接弹这根弦', '这根弦不弹'], answer: 0, why: '0 是空弦，直接弹。不弹才是 ×。' } },
  ],
  degree: [
    { big: '每个和弦在调里都有一个座位号', small: '记住座位号，换调就不用重新背。' },
    { big: 'C 调里，C 坐 1 号，G 坐 5 号', visual: { seats: ['C', 'Dm', 'Em', 'F', 'G', 'Am', 'B°'], numbers: true, on: [0, 4] } },
    { big: '换到 G 调，人换了，座位号不变', small: 'G 调里，G 坐 1 号，D 坐 5 号。', visual: { seats: ['G', 'Am', 'Bm', 'C', 'D', 'Em', 'F♯°'], numbers: true, on: [0, 4] } },
    { big: '很多流行歌，都用这四个座位：1、5、6、4', small: '在 C 调里，就是 C、G、Am、F。', visual: { seats: ['C', 'G', 'Am', 'F'], labels: ['1', '5', '6', '4'] }, sound: progression(['C', 'G', 'Am', 'F']) },
    { label: '试一试', big: '弹 C、G、Am、F，每弹一个说出座位号', small: '一、五、六、四。', visual: { seats: ['C', 'G', 'Am', 'F'], labels: ['1', '5', '6', '4'] } },
    { quiz: { q: 'C 调里，5 号座位是哪个和弦？', options: ['F', 'G', 'Am'], answer: 1, why: '从 C 数到第 5 个，是 G。' } },
  ],
  pickup: [
    { big: '有的歌，不是从第一拍开始唱的', small: '它会先“抢跑”一个音。' },
    { big: '抢跑的这个音，叫弱起', small: '就像喊“预备——跳”，“预备”就是弱起。' },
    { big: '听：第 4 拍先响，下一拍才是真正的开始', small: '金色的就是弱起。',
      sound: { hits: [0, 1, 2, 3, 4], notes: [[], [], [], [64], [67]] }, visual: { seats: ['1', '2', '3', '4', '1'], on: [3] } },
    { big: '数到“4”时弹，接着回到“1”', small: '这两个音连起来最容易乱，单独多练几遍。', visual: { seats: ['4', '1'], on: [0] }, sound: { notes: [[64], [67]], lengths: [.9, 1.5] } },
    { label: '试一试', big: '数 1 2 3，在 4 弹最细的空弦', small: '接着在下一个“1”弹最细的弦第 3 格。', sound: { hits: [0, 1, 2, 3, 4], notes: [[], [], [], [64], [67]] } },
    { quiz: { q: '弱起是什么？', options: ['歌在第一拍之前先出现的音', '歌最后一个音'], answer: 0, why: '它在正式的“1”之前，先抢跑。' } },
  ],
};

// 给纯文字的页面配动画：课程 id → { 页码（从 0 数）: 动画名 }
export const CARD_ANIMS = {
  pulse: { 4: 'swing' }, 'spoken-rhythm': { 0: 'beat' }, degree: { 0: 'stairs' }, pickup: { 0: 'beat', 1: 'beat' },
  position2: { 0: 'slide', 1: 'press' }, position3: { 0: 'stack', 3: 'slide' }, barre: { 1: 'barre', 2: 'barre', 3: 'daily' },
  fingerstyle: { 0: 'vibrate' }, 'pick-basics': { 0: 'swing', 1: 'press', 2: 'swing' }, syncopation: { 0: 'beat' },
  melody: { 0: 'low', 3: 'slide' }, bass: { 0: 'low' }, harmonics: { 1: 'press', 2: 'vibrate' },
  'voice-leading': { 0: 'stairs', 3: 'capo' }, performance: { 0: 'beat', 1: 'daily', 2: 'slide', 3: 'vibrate' }, articulation: { 3: 'mute' },
  sevenths: { 0: 'stack' }, transcribe: { 0: 'low', 1: 'home' }, 'chord-grip': { 1: 'wire', 2: 'press' }, 'chord-switch': { 0: 'slide', 3: 'swing' },
  'strum-groove': { 0: 'beat' }, 'palm-mute': { 0: 'mute', 3: 'mute' }, legato: { 0: 'vibrate' },
  origins: { 0: 'beat', 1: 'vibrate' }, 'guitar-history': { 0: 'hold', 1: 'vibrate', 2: 'hold', 3: 'vibrate' }, 'black-music': { 0: 'beat' },
  styles: { 0: 'vibrate', 1: 'swing', 2: 'vibrate', 4: 'home' }, emotion: { 0: 'vibrate', 2: 'wire' },
  hold: { 0: 'hold', 1: 'hold', 2: 'hold', 3: 'hold' }, tuning: { 0: 'tuner', 2: 'tuner', 3: 'tuner' }, strings: { 1: 'hold', 2: 'wire', 3: 'slide' },
  'first-pluck': { 0: 'vibrate', 1: 'vibrate', 3: 'mute' }, 'first-note': { 0: 'press', 1: 'wire', 2: 'press' }, 'first-fingers': { 1: 'press', 3: 'press' },
  semitone: { 4: 'stairs' }, scale: { 0: 'stairs' }, 'note-value': { 3: 'mute' }, 'score-marks': { 0: 'tie', 2: 'vibrate' },
  key: { 0: 'home', 1: 'home', 3: 'home', 4: 'stairs' }, range: { 0: 'stairs' }, capo: { 0: 'capo', 1: 'capo', 3: 'capo', 4: 'barre', 5: 'barre' },
  'sore-fingers': { 0: 'press', 2: 'daily' }, buzz: { 0: 'wire', 1: 'press', 2: 'press' }, 'out-of-tune': { 0: 'tuner', 2: 'tuner', 3: 'tuner' },
  'how-long': { 0: 'daily', 1: 'beat', 2: 'daily', 3: 'daily' }, 'f-chord': { 0: 'barre', 1: 'barre', 3: 'daily' }, 'small-hands': { 1: 'press' },
  'lost-rhythm': { 0: 'beat', 1: 'beat', 2: 'slide', 3: 'beat' }, 'alt-tuning': { 0: 'tuner', 4: 'tuner' },
};

/** 一节课实际展示的卡片：在选择题前插入“最容易犯的错”，内容来自课程的 pitfalls */
export function deckCards(lesson) {
  const anims = CARD_ANIMS[lesson.id] ?? {};
  const cards = studyCards[lesson.id].map((card, i) => anims[i] ? { ...card, visual: { anim: anims[i] } } : card);
  const mistakes = (lesson.pitfalls ?? []).map(([problem, fix]) => ({ label: '最容易犯的错', big: problem, small: fix }));
  const firstQuiz = cards.findIndex(card => card.quiz);
  return [...cards.slice(0, firstQuiz), ...mistakes, ...cards.slice(firstQuiz)];
}
