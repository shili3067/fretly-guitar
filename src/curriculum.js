import { addEditions, shape } from './catalog-editions.js';
import { themeSongs } from './theme-fingerstyle.js';
import { fingerstyleStudySongs } from './fingerstyle-studies.js';
import { endOfWorld } from './end-of-world-editions.js';
import { practiceSongs } from './practice-songs.js';
import { easySongs } from './easy-themes.js';
import { farewellFingerstyleSong } from './farewell-fingerstyle.js';
import { internationaleEditions, internationaleSoloSong } from './internationale-fingerstyle.js';
import { yiWanCiFingerstyleSong } from './yi-wan-ci-fingerstyle.js';
import { classics } from './classic-songs.js';
import { beginnerSongs } from './beginner-songs.js';
import { spokenCells, spokenRhythms } from './spoken-rhythm.js';
// Technique thresholds use accumulated active practice minutes.
export const trainingPlan = {
  dailyMinutes: 35,
  slots: [
    { id: 'fretboard', minutes: [5, 8] },
    { id: 'rhythm', minutes: [5, 4] },
    { id: 'chords', minutes: [5, 4] },
    { id: 'song', minutes: [15, 15] },
    { id: 'ear', minutes: [5, 4] },
  ],
};

// 新增的练习一律追加在数组末尾：存档里记的是序号，插在中间会让老存档指到别的练习上。
// fresh: 这一批是后加的内容，已经够条件的老用户也会看到 NEW。
const PERMUTATION_TIPS = {
  1: '食指起步：其余手指落下时，食指留在弦上不抬。',
  2: '中指起步：留意食指别跟着翘起来。',
  3: '无名指起步：无名指和小指最不独立，放慢也要落准。',
  4: '小指起步：小指用指尖按，别塌成平的。',
};
function moreFretboard() {
  const known = new Set(['1234', '1324', '1243', '4321', '1423']);
  const perms = [];
  const walk = (rest, picked) => rest.length ? rest.forEach((n, i) => walk([...rest.slice(0, i), ...rest.slice(i + 1)], [...picked, n])) : perms.push(picked);
  walk([1, 2, 3, 4], []);
  // 24 种指序里还没有的 19 种，按起手指从易到难排：食指 → 中指 → 无名指 → 小指
  const permutations = perms.filter(order => !known.has(order.join(''))).map((order, i) => ({
    name: `指序 ${order.join('–')}`, minutes: 130 + i * 40, fingers: order, strings: [4, 3, 2, 3], tip: PERMUTATION_TIPS[order[0]], fresh: true,
  }));
  return [
    { name: '六弦全走 1–2–3–4', minutes: 40, fingers: [1, 2, 3, 4], strings: [6, 5, 4, 3, 2, 1], tip: '从第 6 弦一路弹到第 1 弦，每根弦四个音。', fresh: true },
    { name: '六弦下行 4–3–2–1', minutes: 85, fingers: [4, 3, 2, 1], strings: [1, 2, 3, 4, 5, 6], tip: '从第 1 弦弹回第 6 弦，小指先落。', fresh: true },
    { name: '弱指 3–4–3–4', minutes: 100, fingers: [3, 4, 3, 4], strings: [3, 2, 3], tip: '只练无名指和小指，这两根最不听话。', fresh: true },
    { name: '弱指 2–4–2–4', minutes: 125, fingers: [2, 4, 2, 4], strings: [3, 2, 3], tip: '中指和小指隔一品，手别跟着转。', fresh: true },
    { name: '隔指 1–3–1–3', minutes: 60, fingers: [1, 3, 1, 3], strings: [4, 3, 2, 3], tip: '食指和无名指隔一品，为和弦跨度做准备。', fresh: true },
    { name: '八分 1–2–3–4', minutes: 180, fingers: [1, 2, 3, 4], strings: [4, 3, 2, 3], subdivision: 2, tip: '每拍两个音，先比四分音符慢一半的速度。', fresh: true },
    { name: '三连音 1–2–4', minutes: 230, course: 'triplet', fingers: [1, 2, 4], strings: [4, 3, 2, 3], subdivision: 3, tip: '一拍三个音，数「1 拉 里」。', fresh: true },
    { name: '三连音 1–3–4', minutes: 260, course: 'triplet', fingers: [1, 3, 4], strings: [4, 3, 2, 3], subdivision: 3, tip: '三连音换一组手指，重音还在每拍第一个音。', fresh: true },
    { name: '大跳弦 6–4–5–3', minutes: 300, fingers: [1, 2, 3, 4], strings: [6, 4, 5, 3, 4, 2, 3, 1], tip: '隔一根弦再退回来，右手要提前找弦。', fresh: true },
    { name: '六弦换把上行', minutes: 380, fingers: [1, 2, 3, 4], strings: [6, 5, 4, 3, 2, 1], shift: true, tip: '每换一根弦往琴身挪一品，眼睛先看落点。', fresh: true },
    { name: '十六分 1–2–3–4', minutes: 460, course: 'sixteenth', fingers: [1, 2, 3, 4], strings: [4, 3, 2, 3], subdivision: 4, tip: '一拍四个音。速度很慢也没关系，四个音要一样长。', fresh: true },
    ...permutations,
  ];
}

// A 小调五声第一把位：[弦, 品, 手指]，从第 6 弦往第 1 弦
const PENTA_BOX_1 = [[6, 5, 1], [6, 8, 4], [5, 5, 1], [5, 7, 3], [4, 5, 1], [4, 7, 3], [3, 5, 1], [3, 7, 3], [2, 5, 1], [2, 8, 4], [1, 5, 1], [1, 8, 4]];
const BLUES_BOX_1 = [[6, 5, 1], [6, 8, 4], [5, 5, 1], [5, 6, 2], [5, 7, 3], [4, 5, 1], [4, 7, 3], [3, 5, 1], [3, 7, 3], [3, 8, 4], [2, 5, 1], [2, 8, 4], [1, 5, 1], [1, 8, 4]];
const scalePath = box => [...box, ...[...box].reverse()];
// A 大调五声（第 2–5 品）和 A 小调五声第二把位（第 7–10 品）
const MAJOR_BOX_A = [[6, 2, 1], [6, 5, 4], [5, 2, 1], [5, 4, 3], [4, 2, 1], [4, 4, 3], [3, 2, 1], [3, 4, 3], [2, 2, 1], [2, 5, 4], [1, 2, 1], [1, 5, 4]];
const PENTA_BOX_2 = [[6, 8, 2], [6, 10, 4], [5, 7, 1], [5, 10, 4], [4, 7, 1], [4, 10, 4], [3, 7, 1], [3, 9, 3], [2, 8, 2], [2, 10, 4], [1, 8, 2], [1, 10, 4]];

export const fretboardPatterns = [
  { name: '单弦 1–2–3–4', minutes: 0, fingers: [1, 2, 3, 4], strings: [3], tip: '每拍一个音，手指落在品丝后方。' },
  { name: '跨弦往返', minutes: 25, fingers: [1, 2, 3, 4], strings: [4, 3, 2, 3], tip: '换弦时拍子继续走。' },
  { name: '交替 1–3–2–4', minutes: 70, fingers: [1, 3, 2, 4], strings: [4, 3, 2, 3], tip: '避免邻指跟着抬得太高。' },
  { name: '交替 1–2–4–3', minutes: 110, fingers: [1, 2, 4, 3], strings: [4, 3, 2, 3], tip: '小指落下后，再让无名指接上。' },
  { name: '换弦移动把位', minutes: 210, fingers: [1, 2, 3, 4], strings: [4, 3, 2], shift: true, tip: '每换一根弦，整只手移动一品。' },
  { name: '下行 4–3–2–1', minutes: 55, fingers: [4, 3, 2, 1], strings: [2, 3, 4], tip: '从小指起，练干净的反向落指。' },
  { name: '跳弦 1–4–2–3', minutes: 155, fingers: [1, 4, 2, 3], strings: [5, 3, 1, 3], tip: '跨过一根弦时保持右手动作小。' },
  { name: '八分蜘蛛练习', minutes: 320, fingers: [1, 3, 2, 4], strings: [4, 2, 3, 1], subdivision: 2, tip: '每拍两音，速度从新手档起。' },  ...moreFretboard(),
  // 进阶 D：五声音阶把位。path 直接给出 [弦, 品, 手指]，上行再下行。只能追加在末尾。
  { name: '五声第一把位', minutes: 0, course: 'penta-box1', fingers: [1, 3, 4], strings: [6, 5, 4, 3, 2, 1], subdivision: 2, path: scalePath(PENTA_BOX_1), tip: 'A 小调五声，第 5 到 8 品。食指 5 品、无名指 7 品、小指 8 品，手不挪。', fresh: true },
  { name: '蓝调音阶 · 第一把位', minutes: 0, course: 'blue-note', fingers: [1, 2, 3, 4], strings: [6, 5, 4, 3, 2, 1], subdivision: 2, path: scalePath(BLUES_BOX_1), tip: '五声把位多两个蓝调音：第 5 弦 6 品、第 3 弦 8 品。只路过，别停。', fresh: true },
  { name: '大调五声 · A 调第 2 品', minutes: 0, course: 'penta-major', fingers: [1, 3, 4], strings: [6, 5, 4, 3, 2, 1], subdivision: 2, path: scalePath(MAJOR_BOX_A), tip: '第一把位往下挪三品，根音 A 在第 6 弦 5 品、第 1 弦 5 品。', fresh: true },
  { name: '五声第二把位', minutes: 0, course: 'penta-boxes', fingers: [1, 2, 3, 4], strings: [6, 5, 4, 3, 2, 1], subdivision: 2, path: scalePath(PENTA_BOX_2), tip: '第 7 到 10 品，和第一把位共用 7、8 品的音。', fresh: true },
];

// accents：重音所在的格（从 0 数）。有 accents 的节奏型，其余格都是弱音；没有 accents 就是平均音量。
// 4/4 拍天然强弱是「强 弱 次强 弱」；流行 / 摇滚把重音放在 2、4 拍（backbeat），对应八分格的 2、6。
const baseRhythmPatterns = [
  { name: '四分下扫', minutes: 0, strokes: '↓ · ↓ · ↓ · ↓ ·', accents: [0, 4], tip: '一拍扫一下，1、3 拍稍重：强 弱 次强 弱。' },
  { name: '八分连续', minutes: 25, course: 'pulse', strokes: '↓ ↑ ↓ ↑ ↓ ↑ ↓ ↑', tip: '先练平均：上下扫音量一样大。' },
  { name: '强弱 · 重音一三', minutes: 30, course: 'pulse', strokes: '↓ ↑ ↓ ↑ ↓ ↑ ↓ ↑', accents: [0, 4], tip: '只有 1、3 拍的下扫重，其余轻轻带过。民谣、进行曲的味道。' },
  { name: '强弱 · 重音二四', minutes: 40, course: 'pulse', strokes: '↓ ↑ ↓ ↑ ↓ ↑ ↓ ↑', accents: [2, 6], tip: '重音挪到 2、4 拍，就是流行和摇滚的律动（鼓手的军鼓打在这里）。' },
  { name: '八分扫弦', minutes: 45, course: 'pulse', strokes: '↓ · ↓ ↑ · ↑ ↓ ↑', accents: [2, 6], tip: '万能节奏型：下 下上 上下上。第三拍空挥，2、4 拍重。' },
  { name: '二四拍闷扫', minutes: 90, course: 'syncopation', strokes: '↓ · × ↑ ↓ · × ↑', accents: [2, 6], tip: '× 是闷扫，落在 2、4 拍当军鼓，要干脆有力。' },
  { name: '反拍切分', minutes: 140, course: 'syncopation', strokes: '↓ ↑ · ↑ · ↑ ↓ ·', accents: [3, 5], tip: '第二、第三拍空挥，重音落在反拍的上扫。' },
  { name: '强弱 · 重音反拍', minutes: 160, course: 'syncopation', strokes: '↓ ↑ ↓ ↑ ↓ ↑ ↓ ↑', accents: [1, 3, 5, 7], tip: '只让 & 的上扫响亮，下扫轻碰。放克、雷鬼的感觉。' },
  { name: '十六分扫弦', minutes: 270, course: 'syncopation', subdivision: 4, strokes: '↓ · · ↑ ↓ ↑ · ↑ ↓ · ↓ ↑ · ↑ ↓ ·', accents: [4], tip: '数 1 e & a，第 2 拍重、第 4 拍空出来。先降速保持手的连续摆动。' },
];

const phrasePatterns = spokenRhythms.map(phrase => {
  const syllables = spokenCells(phrase);
  return {
    name: phrase.name, minutes: phrase.minutes, subdivision: 4, syllables,
    strokes: syllables.map(syllable => syllable ? '↓' : '·').join(' '),
    tip: phrase.cue,
  };
});

export const rhythmPatterns = [...baseRhythmPatterns, ...phrasePatterns];

// 和弦分解（右手手指拨弦）：低 = 根音（拇指），低2 = 次低音弦（交替低音），1/2/3 = 1、2、3 弦（a/m/i）。
// kind: 'arp' 的时长计入指弹；meter 3 是三拍子（斯卡布罗集市、匆匆那年）。名字是速度纪录的键，别改。
export const arpPatterns = [
  { name: '分解 · 低音交替', kind: 'arp', minutes: 0, course: 'open', strokes: '低 3 2 1 低 3 2 1', accents: [0, 4], tip: '拇指拨根音，i m a 依次拨 3、2、1 弦。1、3 拍的低音稍重。' },
  { name: '分解 · 上下往返', kind: 'arp', minutes: 0, course: 'open', strokes: '低 3 2 1 2 3 2 1', accents: [0], tip: '低音起步，高音弦上行再返回，像波浪。只有第一拍的低音重。' },
  { name: '分解 · 三拍子', kind: 'arp', minutes: 20, course: 'open', meter: 3, strokes: '低 3 2 1 2 3', accents: [0], tip: '一小节三拍：强 弱 弱。《斯卡布罗集市》《匆匆那年》都是这个感觉。' },
  { name: '分解 · 切分', kind: 'arp', minutes: 90, course: 'syncopation', strokes: '低 · 3 2 · 1 2 3', accents: [0], tip: '保留空拍，让分解音落在反拍。' },
  { name: '分解 · 交替低音', kind: 'arp', minutes: 60, course: 'fingerstyle', strokes: '低 2 低2 1 低 2 低2 1', accents: [0, 2, 4, 6], tip: 'Travis 指法：拇指在两根低音弦间一拍一下来回，像鼓点一样稳；手指在反拍上点高音。' },
];
// 第二批节奏型和分解。同样只能追加在末尾（见 moreFretboard 的说明）。
// 八分音符的格子里：双数格是下扫的位置，单数格是上扫的位置，空挥用「·」，手一直在摆。
const moreRhythmPatterns = [
  { name: '下 下 下上 下上', minutes: 35, course: 'pulse', strokes: '↓ · ↓ · ↓ ↑ ↓ ↑', accents: [0, 4], tip: '前两拍各一下，后两拍下上。很多儿歌和民谣的第一个节奏型。', fresh: true },
  { name: '下 下上 下 下上', minutes: 50, course: 'pulse', strokes: '↓ · ↓ ↑ ↓ · ↓ ↑', accents: [0, 4], tip: '「嘭 嚓嚓 嘭 嚓嚓」，两拍一组，校园民谣最常见。', fresh: true },
  { name: '摇滚八分下扫', minutes: 65, course: 'pulse', strokes: '↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓', accents: [2, 6], tip: '八下全是下扫，2、4 拍加重。手腕放松，别用整条手臂砸。', fresh: true },
  { name: '三拍子 · 嘭嚓嚓', minutes: 55, course: 'pulse', meter: 3, strokes: '↓ · ↓ · ↓ ·', accents: [0], tip: '一小节三拍：强 弱 弱。华尔兹的感觉。', fresh: true },
  { name: '三拍子 · 下 下上 下上', minutes: 80, course: 'pulse', meter: 3, strokes: '↓ · ↓ ↑ ↓ ↑', accents: [0], tip: '三拍子的常用扫法，第一拍重，后两拍轻轻带过。', fresh: true },
  { name: '6/8 · 强弱弱 次强弱弱', minutes: 115, course: 'triplet', meter: 3, strokes: '↓ ↓ ↓ ↓ ↓ ↓', accents: [0, 3], tip: '六个八分音符分成两组，每组第一个重。数「1 2 3 4 5 6」。', fresh: true },
  { name: '闷音律动 · 下上 × 上', minutes: 105, course: 'syncopation', strokes: '↓ ↑ × ↑ ↓ ↑ × ↑', accents: [2, 6], tip: '2、4 拍用闷扫代替和弦，像鼓手打军鼓。', fresh: true },
  { name: '切音 · 嘭 嚓', minutes: 125, course: 'palm-mute', strokes: '↓ · × · ↓ ↑ × ·', accents: [2, 6], tip: '扫完立刻用右手掌根把弦捂住，声音要短。', fresh: true },
  { name: '伦巴 · 下 下上 × 上下上', minutes: 150, course: 'syncopation', strokes: '↓ · ↓ ↑ × ↑ ↓ ↑', accents: [4], tip: '第三拍用闷扫，拉丁味就出来了。', fresh: true },
  { name: '雷鬼 · 只弹反拍', minutes: 175, course: 'syncopation', strokes: '· ↓ · ↓ · ↓ · ↓', accents: [1, 3, 5, 7], tip: '正拍空着，只在「&」上扫，而且扫完马上收住。', fresh: true },
  { name: '乡村 · 低音 扫', minutes: 190, course: 'strum-groove', strokes: '低 · ↓ ↑ 低2 · ↓ ↑', accents: [0, 4], tip: '1、3 拍只弹低音弦，2、4 拍扫高音弦。「嘭 嚓嚓 嘭 嚓嚓」。', fresh: true },
  { name: '摇摆 · 三连音 shuffle', minutes: 215, course: 'triplet', subdivision: 3, strokes: '↓ · ↑ ↓ · ↑ ↓ · ↑ ↓ · ↑', accents: [3, 9], tip: '每拍分三份，只弹第一和第三份：「哒 — 嘀 哒 — 嘀」。布鲁斯的走路感。', fresh: true },
  { name: '十六分连续', minutes: 240, course: 'sixteenth', subdivision: 4, strokes: '↓ ↑ ↓ ↑ ↓ ↑ ↓ ↑ ↓ ↑ ↓ ↑ ↓ ↑ ↓ ↑', accents: [0, 4, 8, 12], tip: '一拍四下，每拍第一下稍重。先求均匀，再求快。', fresh: true },
  { name: '十六分 · 下 下 下上 上', minutes: 300, course: 'sixteenth', subdivision: 4, strokes: '↓ · ↓ · ↓ ↑ · ↑ ↓ · ↓ · ↓ ↑ · ↑', accents: [4, 12], tip: '流行歌副歌常用。手保持十六分的摆动，空格就是空挥。', fresh: true },
  { name: '放克 · 十六分闷音', minutes: 360, course: 'sixteenth', subdivision: 4, strokes: '↓ · × ↑ · ↑ × ↑ ↓ · × ↑ · ↑ × ·', accents: [0, 8], tip: '左手一松一紧：× 是松开的闷音。手一直摆，别停。', fresh: true },
];
const moreArpPatterns = [
  { name: '分解 · 下行', kind: 'arp', minutes: 30, course: 'open', strokes: '低 1 2 3 低 1 2 3', accents: [0, 4], tip: '低音之后从 1 弦往回拨到 3 弦，和上行反过来。', fresh: true },
  { name: '分解 · 中间往返', kind: 'arp', minutes: 45, course: 'open', strokes: '低 2 3 2 1 2 3 2', accents: [0], tip: '高音在 2 弦上来回摆，很多慢歌的前奏。', fresh: true },
  { name: '分解 · 三拍嘭嚓嚓', kind: 'arp', minutes: 50, course: 'open', meter: 3, strokes: '低 · 2 · 1 ·', accents: [0], tip: '第一拍低音，后两拍各一个高音。', fresh: true },
  { name: '分解 · 三连音', kind: 'arp', minutes: 130, course: 'triplet', subdivision: 3, strokes: '低 3 2 1 2 3 低 3 2 1 2 3', accents: [0, 6], tip: '一拍三个音，半小节一个来回。12/8 拍的慢歌都是这样。', fresh: true },
  { name: '分解 · 交替低音进阶', kind: 'arp', minutes: 160, course: 'fingerstyle', strokes: '低 3 低2 2 低 1 低2 2', accents: [0, 2, 4, 6], tip: '拇指照旧在两根低音弦上交替，高音换着弦点。', fresh: true },
  { name: '分解 · 十六分琶音', kind: 'arp', minutes: 280, course: 'sixteenth', subdivision: 4, strokes: '低 3 2 3 1 3 2 3 低 3 2 3 1 3 2 3', accents: [0, 8], tip: '一拍四个音。3 弦是「回家」的弦，每隔一个音回来一次。', fresh: true },
];
export const chordRhythmPatterns = [
  ...baseRhythmPatterns,
  ...arpPatterns,
  ...phrasePatterns,
  ...moreRhythmPatterns,
  ...moreArpPatterns,
  // 第三批：进阶 B 摇滚节奏。只能追加在末尾。× 在强力和弦上是闷住的根音。
  { name: '摇滚 · 闷音八分', minutes: 0, course: 'chug', strokes: '× × × × × × × ×', tip: '掌根压住弦，八下全是下拨，力度一样。', fresh: true },
  { name: '摇滚 · 闷闷开', minutes: 0, course: 'rock-accent', strokes: '× × ↓ × × ↓ × ×', accents: [2, 5], tip: '闷、闷、开，开的那一下抬起掌根。手一直下拨，不许快。', fresh: true },
  // 第四批：进阶 R 雷鬼与斯卡。
  { name: '雷鬼 · 2、4 拍切音', minutes: 0, course: 'skank', strokes: '· · ↓ · · · ↓ ·', accents: [2, 6], tip: '雷鬼慢，一小节数 1 2 3 4，只在 2、4 拍切一下，切完马上收住。', fresh: true },
  { name: '斯卡 · 反拍上扫', minutes: 0, course: 'ska-upstroke', strokes: '· ↑ · ↑ · ↑ · ↑', accents: [1, 3, 5, 7], tip: '拍头往下空挥，每个 & 往上切。手腕放松，靠回弹。', fresh: true },
  { name: '三三二 · 扫弦重音', minutes: 0, strokes: '↓ ↑ ↓ ↑ ↓ ↑ ↓ ↑', accents: [0, 3, 6], tip: '八下均分，依次把第 1、4、7 下扫响。' },
  { name: '尾拍加花', minutes: 0, strokes: '↓ · ↓ · ↓ · ↓ ↑', accents: [0, 6], tip: '前三拍各下一扫，第四拍补一个上扫。' },
  { name: '断句 · 留第四拍', minutes: 0, strokes: '↓ ↑ ↓ · ↓ ↑ · ·', accents: [0, 4], tip: '第四拍整拍留空，手腕继续摆。' },
  { name: '交错闷扫', minutes: 0, strokes: '↓ · × ↑ · ↑ × ·', accents: [2, 6], tip: '第二和第四拍闷扫，第三拍只在反拍出声。' },
  { name: '分解 · 低音回环', kind: 'arp', minutes: 0, strokes: '低 3 2 3 1 3 2 3', accents: [0, 4],
    tip: '拇指先拨最低可用弦，食指每个反拍回到 3 弦。第 3 拍用无名指突出 1 弦。' },
];

// 和弦节奏的四档：闷音只练节奏 → 单和弦 → 换和弦（下面各把位）→ 进歌曲（曲目跟练）。
export const MUTED = '闷音';
export const chordPositions = [
  { name: '闷音 · 只练节奏', progression: '左手轻捂六根弦 · 只练右手', chords: [MUTED, MUTED, MUTED, MUTED], muted: true, tip: '左手轻轻盖住所有弦，扫出「嚓嚓」声，专心听拍子和强弱。' },
  { name: '单和弦 · 只按 C', course: 'open', progression: 'C 调 · I', chords: ['C', 'C', 'C', 'C'], tip: '左手按好不动，右手的节奏型和强弱弹稳了再换和弦。' },
  { name: '第一把位 · 简化卡农', course: 'open', progression: 'C 调 · I–V–vi–iii–IV–I–IV–V', chords: ['C', 'G', 'Am', 'Em', 'Fmaj7', 'C', 'Fmaj7', 'G'], tip: '用开放 Fmaj7 代替 F，先每小节换一次。' },
  { name: '第二把位 · G 调循环', minutes: 45, course: 'position2', progression: 'G 调 · I–vi–IV–V', chords: ['G (高三弦)', 'Em (高三弦)', 'C (高三弦)', 'D (高三弦)'], tip: '食指以第 2 品为基准，只拨高三弦。' },
  { name: '第三把位 · C 调循环', minutes: 90, course: 'position3', progression: 'C 调 · I–vi–IV–V', chords: ['C (三把位)', 'Am (三把位)', 'F (三把位)', 'G (三把位)'], tip: '食指以第 3 品为基准，留意共用音。' },
  { name: '大横按 · D 调卡农', minutes: 150, course: 'barre', progression: 'D 调 · I–V–vi–iii–IV–I–IV–V', chords: ['D', 'A', 'Bm', 'F♯m', 'G', 'D', 'G', 'A'], tip: '先单练两个大横按，再弹完整进行。' },
  // 进阶 B 的练习曲《车库一号》：主歌 4 小节 + 副歌 4 小节。只能追加在末尾。
  { name: '车库一号 · 强力和弦', minutes: 0, course: 'power-move', progression: 'E 调 · 主歌 E5–E5–G5–A5 · 副歌 E5–C5–D5–E5', chords: ['E5', 'E5', 'G5', 'A5', 'E5', 'C5', 'D5', 'E5'], tip: '主歌配「摇滚 · 闷闷开」，副歌掌根抬起扫满。', fresh: true },
  // 进阶 R：雷鬼的高三弦小和弦，以及练习曲《岛上的下午》（主歌 8 小节 + 副歌 4 小节）
  { name: '高三弦 · 雷鬼小和弦', minutes: 0, course: 'reggae-triads', progression: 'A 小调 · Am–Dm–Em–Am · 第 5 到 9 品', chords: ['Am (5 品)', 'Dm (5 品)', 'Em (7 品)', 'Am (5 品)'], tip: '只按最细的三根弦。切完左手一松，声音就停。', fresh: true },
  { name: '雷鬼 1–4–5 · 高三弦', minutes: 0, course: 'reggae-changes', progression: 'A 调 · A–D–E–A', chords: ['A (5 品)', 'D (5 品)', 'E (7 品)', 'A (5 品)'], tip: '切完第 4 拍再换，下一小节第 1 拍本来就空着。', fresh: true },
  { name: '12 小节布鲁斯 · A 调', minutes: 0, course: 'blues-12bar', progression: 'A 调 · A7×4 / D7 D7 A7 A7 / E7 D7 A7 E7', chords: ['A7', 'A7', 'A7', 'A7', 'D7', 'D7', 'A7', 'A7', 'E7', 'D7', 'A7', 'E7'], tip: '记成三行。最后一小节的 E7 是「回头」，弹完回到开头。配「摇摆 · 三连音 shuffle」更有味道。', fresh: true },
  // 流行、民谣阶段的和弦进行
  { name: '流行 1–5–6–4 · C 调', minutes: 0, course: 'pop-progressions', progression: 'C 调 · C–G–Am–F', chords: ['C', 'G', 'Am', 'F'], tip: '最常用的一套。主歌分解、副歌扫弦都试试。', fresh: true },
  { name: '卡农进行 · C 调', minutes: 0, course: 'pop-progressions', progression: 'C 调 · C–G–Am–Em–F–C–F–G', chords: ['C', 'G', 'Am', 'Em', 'F', 'C', 'F', 'G'], tip: '低音一路往下走。每个和弦两拍也可以。', fresh: true },
  { name: '4536251 · C 调', minutes: 0, course: 'pop-progressions', progression: 'C 调 · F–G–Em–Am–Dm–G–C', chords: ['F', 'G', 'Em', 'Am', 'Dm', 'G', 'C'], tip: '一路走回 C。Dm 只弹细的四根弦。', fresh: true },
  { name: '奇异恩典 · G 调', minutes: 0, course: 'pop-arrange', progression: 'G 调 · 三拍子 16 小节（公有领域）', chords: ['G', 'G', 'C', 'G', 'G', 'G', 'D', 'D', 'G', 'G', 'C', 'G', 'G', 'D', 'G', 'G'], tip: '配「三拍子 · 嘭嚓嚓」。第一遍分解，第二遍扫弦。', fresh: true },
  { name: '山路 · 民谣', minutes: 0, course: 'travis-melody', progression: 'C 调 · C–C–Am–Am–G–G–C–C', chords: ['C', 'C', 'Am', 'Am', 'G', 'G', 'C', 'C'], tip: '用交替低音的分解型，拇指一拍一下不停。', fresh: true },
  { name: '岛上的下午 · 雷鬼', minutes: 0, course: 'reggae-changes', progression: 'A 小调 · 主歌 Am–Am–Dm–Dm–Am–Am–Em–Em · 副歌 Dm–Em–Am–Am', chords: ['Am (5 品)', 'Am (5 品)', 'Dm (5 品)', 'Dm (5 品)', 'Am (5 品)', 'Am (5 品)', 'Em (7 品)', 'Em (7 品)', 'Dm (5 品)', 'Em (7 品)', 'Am (5 品)', 'Am (5 品)'], tip: '配「雷鬼 · 2、4 拍切音」。12 小节一轮：主歌 8 小节，副歌 4 小节。', fresh: true },
];

export const pickPatterns = [
  { name: '单弦下拨', minutes: 0, fingers: [1, 2, 3, 4], strings: [3], pick: 'down', tip: '拨片只探进弦一点，四分音符都用下拨。' },
  { name: '单弦交替拨', minutes: 70, fingers: [1, 2, 3, 4], strings: [3, 3], subdivision: 2, pick: 'alternate', tip: '按下、上交替，一拍两音。' },
  { name: '跨弦交替拨', minutes: 120, fingers: [1, 2, 3, 4], strings: [4, 3, 2, 3], subdivision: 2, pick: 'alternate', tip: '换弦后继续原来的下上顺序。' },
  { name: '跳弦交替拨', minutes: 240, fingers: [1, 3, 2, 4], strings: [5, 3, 1, 3], subdivision: 2, pick: 'alternate', tip: '跨弦时保留拍点，先求清楚再加速。' },  // 第二批：配合进阶 A · 拨片基本功。只能追加在末尾。
  { name: '六弦交替拨', minutes: 150, course: 'pick-string-change', fingers: [1, 2, 3, 4], strings: [6, 5, 4, 3, 2, 1], subdivision: 2, pick: 'alternate', tip: '每根弦 4 个音，换弦总从下拨开始。从第 6 弦一路走到第 1 弦。', fresh: true },
  { name: '每弦三音 1–2–4', minutes: 190, course: 'pick-string-change', fingers: [1, 2, 4], strings: [4, 3, 2, 3], subdivision: 2, pick: 'alternate', tip: '每根弦 3 个音，换过去下上会对调：一次外侧、一次内侧。', fresh: true },
  { name: '十六分交替拨', minutes: 260, course: 'sixteenth', fingers: [1, 2, 3, 4], strings: [3, 3], subdivision: 4, pick: 'alternate', tip: '一拍四个音，下上下上。先放慢到每个音都一样长。', fresh: true },
];

export const defaultSong = 'internationale-easy';
// track：计入哪条技能线；tier：难度 1–10，对应等级考核里的「难度 ≤ N」。
// 站内可跟练的曲目 playable: true；其他曲目用「计时练习」，配合自己的谱子练。
// 只收录和弦与练习要点，不收录歌词与受版权保护的谱面。
// 站内谱来自有谱么（scripts/add-yopu.mjs 导入）；还没导入的曲子，「找谱」直接打开有谱么搜索。
const find = title => `https://yopu.co/explore#q=${encodeURIComponent(title.replace(/（.*?）| · .*$/g, ''))}`;
// 站外看谱或读取本地文件，不参与内置谱自动分级。
function reference(id, work, artist, skill, links, extra = {}) {
  const version = extra.version ?? '弹唱';
  return { id, title: work + ' · ' + version, artist, reference: true, track: 'sing', tier: 4, skill, links, ...extra };
}

export const songs = [
  reference('shi-wan-xi-pi-sing', '十万嬉皮', '万能青年旅店', 'A 调和 G 调弹唱', [
    ['A 调弹唱谱', 'https://guistudy.com/tabs/1sdc8g4eVRw'], ['G 调弹唱谱（付费）', 'https://www.guitarworld.com.cn/pu/q55560']], { aliases: '万青' }),
  reference('shi-wan-xi-pi-finger', '十万嬉皮', '万能青年旅店', '暂未找到可核实的指弹独奏谱，可打开本地文件', undefined,
    { aliases: '万青', track: 'finger', tier: 6, version: '指弹' }),
  reference('da-shi-sui-xiong-kou-solo', '大石碎胸口', '万能青年旅店', '电吉他尾奏 · 附谱演示', [
    ['尾奏附谱', 'https://www.bilibili.com/video/BV1Lk4y1D7Lp/'], ['尾奏示范', 'https://www.bilibili.com/video/BV1zj41177JZ/']],
    { aliases: '万青', track: 'strum', tier: 7, version: '电吉他 Solo' }),
  reference('night-star-sing', '夜空中最亮的星', '逃跑计划', '弹唱谱与动态谱示范', [
    ['弹唱谱', 'https://guistudy.com/tabs/1sdjVF5gfb6'], ['动态谱示范', 'https://www.bilibili.com/video/BV1Ad4y117aK/']], { exercise: 'night-star' }),
  reference('ai-he-zazazsu', '爱河', 'ZaZaZsu', 'G 调弹唱', [['弹唱谱（付费）', 'https://www.guitarworld.com.cn/pu/q162966']], { workId: 'ai-he-zazazsu' }),
  reference('ai-he-shenma', '爱河', '神马乐团', 'C 调弹唱', [['弹唱谱（付费）', 'https://www.guitarworld.com.cn/pu/q20805']], { workId: 'ai-he-shenma' }),
  reference('wu-ming-zhi-hai', '无名之海', '石岩', '暂未找到可核实的吉他谱，可打开本地 Guitar Pro 或 MusicXML'),
  reference('hai-ou-escape', '海鸥', '逃跑计划', 'A 调简易版', [
    ['A 调弹唱谱', 'https://guistudy.com/tabs/1sdbsyysczI'], ['动态谱示范', 'https://www.bilibili.com/video/BV1X841167jA/']], { workId: 'hai-ou-escape' }),
  reference('hai-ou-cao-fang', '海鸥', '曹方', '弹唱和弦谱', [['和弦谱', 'https://chord4.com/tabs/19666']], { workId: 'hai-ou-cao-fang' }),
  reference('dong-fang-zhi-zhu-sing', '东方之珠', '罗大佑', 'D 调弹唱', [['弹唱谱（付费）', 'https://www.guitarworld.com.cn/pu/q31664']]),
  reference('dong-fang-zhi-zhu-finger', '东方之珠', '罗大佑', '简易指弹与独奏', [
    ['D 调指弹谱', 'https://guistudy.com/tabs/1sdirs6ko3E'], ['C 调独奏谱', 'https://www.jtp123.com/html/info/61023.html']], { track: 'finger', tier: 6, version: '指弹' }),
  reference('zai-yu-zhong-wang-feng', '在雨中', '汪峰', 'C 调弹唱与附谱演示', [
    ['弹唱谱（付费）', 'https://www.guitarworld.com.cn/pu/q65423'], ['附谱演示', 'https://www.bilibili.com/video/BV1jWoXY4ED5/']], { workId: 'zai-yu-zhong-wang-feng' }),
  reference('zai-yu-zhong-liu', '在雨中', '刘家昌、尤雅', 'G 调弹唱', [['弹唱谱', 'https://www.yuepugc.com/118832.html']], { workId: 'zai-yu-zhong-liu' }),
  ...beginnerSongs,
  ...easySongs,
  ...practiceSongs,
  ...themeSongs,
  ...fingerstyleStudySongs,
  { ...farewellFingerstyleSong, version: '困难' },
  { id: 'farewell-mid', title: '送别 · 中级指弹', artist: '奥德威曲 · 李叔同填词', track: 'finger', tier: 4, key: 'G', bpm: 76, playable: true, skill: '16 小节 · 旋律与交替低音' },
  ...classics.map(({ bars, skill, ...song }) => ({
    ...song, track: 'finger', playable: true, skill: `${bars.length} 小节指弹练习版 · ${skill}`,
  })),
  { id: 'romantic-ageru-yo', track: 'finger', tier: 7, title: '献给你的罗曼蒂克 · 七龙珠', artist: '橋本潮', key: 'D', bpm: 152, skill: 'ロマンティックあげるよ · 片尾曲 · 53 小节指弹练习版', playable: true, url: 'https://ichigos.com/sheets/d#s4784' },
  { id: 'happy-new-year-intermediate', track: 'finger', tier: 5, title: '新年好 · 中级指弹', artist: '儿歌', key: 'E♭', bpm: 120, capo: 3, skill: '50 小节 · 3/4 拍', playable: true, url: 'https://guistudy.com/tabs/1sdiiPoZEvI' },
  { id: 'twinkle-intermediate', track: 'sing', tier: 4, title: '小星星 · 中级弹唱', artist: '儿歌', key: 'G', bpm: 90, skill: '25 小节 · 4/4 拍', playable: true, url: 'https://guistudy.com/tabs/1sdiPfZz9lI' },
  { id: 'ode-to-joy-d', track: 'finger', tier: 6, title: '欢乐颂 · D 调指弹', artist: '贝多芬', key: 'D', bpm: 105, capo: 2, skill: '30 小节 · 4/4 拍', playable: true, url: 'https://guistudy.com/tabs/1yDF23h9vKz' },
  { id: 'happy-birthday-fingerstyle', track: 'finger', tier: 4, title: '生日快乐 · 指弹', artist: '儿歌', key: 'C', bpm: 90, skill: '17 小节 · 3/4 拍', playable: true, url: 'https://guistudy.com/tabs/1zgXkbpFmbq' },
  { id: 'summer-polaroids', track: 'sing', tier: 5, title: '夏日最美的三十张拍立得相片', artist: '椅子乐团', key: 'E', bpm: 84, skill: '24 小节 · 弹唱', playable: true, url: 'https://yopu.co/view/3PbL3ER1' },
  { id: 'jingle-bells', version: '困难', key: 'G', sourceBpm: 115, track: 'finger', tier: 6, title: '铃儿响叮当', artist: '詹姆斯·皮尔彭特', skill: 'G 调指弹 · 旋律与低音 · 浪淘沙编配', playable: true, url: 'https://yopu.co/view/aPea8vGP' },
  // 指弹
  { id: 'end-of-world-chords', archived: true, track: 'finger', tier: 7, title: 'The End of the World · 原版指弹', artist: 'Skeeter Davis', key: 'C', bpm: 120, skill: '标准调弦 · 36 小节 · 12/8 拍', playable: true, url: 'https://guistudy.com/tabs/oOFJjnKH' },
  { id: 'canon-c', track: 'finger', tier: 8, title: '卡农 · C 调指弹', artist: '帕赫贝尔', key: 'C', bpm: 73, skill: '41 小节 · C 调指弹', playable: true, url: 'https://guistudy.com/tabs/1sdixfUd4Vc' },
  { id: 'kikujiro-chords', track: 'finger', tier: 9, title: '菊次郎的夏天 · 原版指弹', artist: '久石让', key: 'C', bpm: 80, capo: 2, skill: '标准调弦 · 31 小节 · 指弹独奏', playable: true, url: 'https://guistudy.com/tabs/1sdcCptozVA' },
  { id: 'creep-chords', track: 'finger', tier: 10, title: 'Creep · Gabriella Quevedo 指弹', artist: 'Radiohead', key: 'C', bpm: 109, skill: '标准调弦 · 44 小节 · 指弹独奏', playable: true, url: 'https://guistudy.com/tabs/21kHlzJliCH' },
  { id: 'red-river', key: 'E', capo: 2, track: 'finger', tier: 3, title: '红河谷', artist: '传统民歌', skill: '4/4 弱起、单音时值与 D / G / A 和弦图', playable: true, url: 'https://yopu.co/view/BXjDoVBp' },
  { id: 'red-river-fs', track: 'finger', tier: 5, title: '红河谷 · 入门指弹', artist: '传统民歌 · 站内编配', key: 'E', capo: 2, skill: '第一首双声部：旋律 + 拇指低音，长音里加和弦修饰音', playable: true },
  { id: 'ode-to-joy', key: 'C', track: 'finger', tier: 2, title: '欢乐颂', artist: '贝多芬（公有领域）', skill: '只用 1、2 弦前三品的单音旋律，站内编配', playable: true, url: 'https://www.guitarnick.com/ode-to-joy-easy-guitar-song-beginners-tab.html' },
  { id: 'rising-sun', track: 'finger', tier: 4, title: '日升之屋 House of the Rising Sun', artist: '美国民谣（公有领域）', chords: 'Am C D F E', skill: '6/8 分解和弦，经典入门指弹', url: find('日升之屋 House of the Rising Sun') },
  { ...internationaleSoloSong, archived: true },
  ...internationaleEditions.songs,
  ...endOfWorld.songs,
  { id: 'internationale-fingerstyle', archived: true, track: 'finger', tier: 7, title: '国际歌 · 指弹版', artist: '用户提供的吉他谱', skill: '从弱起开始，练主旋律和分解伴奏', playable: true },
  { id: 'greensleeves', track: 'finger', tier: 5, title: '绿袖子 Greensleeves', artist: '英国民谣（公有领域）', skill: '小调旋律与低音，3/4 拍', url: find('绿袖子 Greensleeves') },
  { id: 'cong-cong', track: 'finger', tier: 8, title: '匆匆那年', artist: '用户提供的指弹谱', course: 'barre', minutes: 150, skill: '封闭和弦与三拍子分解和弦与旋律', playable: true },
  { id: 'dust-in-wind', track: 'finger', tier: 7, title: 'Dust in the Wind', artist: 'Kansas', skill: 'Travis 交替低音的经典曲', url: find('Dust in the Wind') },
  { id: 'sound-of-silence-fs', track: 'finger', tier: 9, title: '寂静之声 · G♭ 调指弹', artist: 'Simon & Garfunkel', key: 'G♭', bpm: 98, capo: 4, skill: '35 小节 · 指弹独奏', playable: true, url: 'https://guistudy.com/tabs/1yDEi3rGxRY' },
  { id: 'romance', track: 'finger', tier: 6, title: '爱的罗曼史（前段）', artist: '西班牙民谣（公有领域）', skill: '三连音分解与旋律保持', url: find('爱的罗曼史（前段）') },
  { id: 'blackbird', track: 'finger', tier: 8, title: 'Blackbird', artist: 'The Beatles', skill: '双音拨弦与换把', url: find('Blackbird') },
  { id: 'city-of-stars', track: 'finger', tier: 9, title: 'City of Stars', artist: 'Ryan Gosling / Emma Stone', key: 'F', bpm: 100, capo: 3, skill: '标准调弦 · 37 小节 · 原版指弹', playable: true, url: 'https://guistudy.com/tabs/oOEreaaO' },
  shape,
  { id: 'por-una-cabeza', track: 'finger', tier: 10, title: '一步之遥', artist: 'Carlos Gardel', skill: '2/4 拍 · 重音与旋律伴奏平衡', playable: true, url: 'https://yopu.co/view/aPelG2LX' },
  { id: 'phantom', track: 'finger', tier: 10, title: '歌剧魅影', artist: 'Andrew Lloyd Webber', skill: '换把和动态对比', url: find('歌剧魅影') },
  // 弹唱
  { id: 'horse-no-name', track: 'sing', tier: 2, title: 'A Horse with No Name', artist: 'America', chords: 'Em D6/9', skill: '全曲两个和弦，专心让右手不停', url: find('A Horse with No Name') },
  { id: 'stand-by-me', track: 'sing', tier: 3, title: 'Stand By Me', artist: 'Ben E. King', chords: 'G Em C D', skill: 'I–vi–IV–V 经典进行', url: find('Stand By Me') },
  { id: 'let-it-be', track: 'sing', tier: 3, title: 'Let It Be', artist: 'The Beatles', chords: 'C G Am F', skill: 'F 可先用 Fmaj7 代替', url: find('Let It Be') },
  { id: 'hallelujah', track: 'sing', tier: 4, title: 'Hallelujah', artist: 'Leonard Cohen', chords: 'C Am F G E', skill: '6/8 拍分解弹唱', url: find('Hallelujah') },
  { id: 'sound-of-silence', track: 'sing', tier: 5, title: '寂静之声 · E 调弹唱', artist: 'Simon & Garfunkel', key: 'E', bpm: 100, capo: 4, skill: '39 小节 · 弹唱', playable: true, url: 'https://guistudy.com/tabs/1H9Wy3MCT' },
  { id: 'yi-wan-ci', track: 'sing', tier: 6, title: '一万次悲伤', artist: '逃跑计划', skill: '扫弦弹唱，段落动态', playable: true, url: 'https://yopu.co/view/gXg8vAKP' },
  yiWanCiFingerstyleSong,
  { id: 'september', track: 'finger', tier: 7, title: 'Wake Me Up When September Ends', artist: 'Green Day', key: 'C', bpm: 105, skill: '标准调弦 · 55 小节 · 指弹独奏', playable: true, url: 'https://guistudy.com/tabs/HXqA1yTt' },
  { id: 'wonderwall', track: 'sing', tier: 5, title: 'Wonderwall', artist: 'Oasis', chords: 'Em7 G Dsus4 A7sus4 Cadd9', skill: '无名指小指全程不动（锚定指），十六分扫弦', url: find('Wonderwall') },
  { id: 'oasis', track: 'sing', tier: 6, title: 'Don’t Look Back in Anger', artist: 'Oasis', skill: '完整伴奏和段落动态', url: find('Don’t Look Back in Anger') },
  { id: 'hotel-california', track: 'sing', tier: 8, title: 'Hotel California', artist: 'Eagles', chords: 'Bm F♯ A E G D Em F♯', skill: '横按和弦进行与分解', url: find('Hotel California') },
  // 扫弦 · 电吉他
  { id: 'internationale', archived: true, track: 'strum', tier: 6, title: '国际歌 · 扫弦版', artist: '用户提供的吉他谱', skill: '看原谱，逐小节听示范和跟弹', playable: true },
  { id: 'come-as-you-are', track: 'strum', tier: 3, title: 'Come as You Are', artist: 'Nirvana', skill: '先练主 riff 的交替拨和换弦', url: find('Come as You Are') },
  { id: 'come-together', track: 'strum', tier: 5, title: 'Come Together', artist: 'The Beatles', skill: '练电吉他声部的节奏与留白', url: find('Come Together') },
  { id: 'adored', track: 'strum', tier: 6, title: 'I Wanna Be Adored', artist: 'The Stone Roses', skill: '练主 riff、延音和重复段稳定度', url: find('I Wanna Be Adored') },
  { id: 'teen-spirit', track: 'strum', tier: 6, title: 'Smells Like Teen Spirit', artist: 'Nirvana', skill: '强力和弦、闷音与段落动态', url: find('Smells Like Teen Spirit') },
  { id: 'roses', track: 'strum', tier: 10, title: 'I Am the Resurrection', artist: 'The Stone Roses', skill: '先弹主歌，再分段处理尾奏', url: find('I Am the Resurrection') },
];
addEditions(songs);
export const TRACK_LABEL = { finger: '指弹', sing: '弹唱', strum: '扫弦 · 电吉他' };
// 计时练习满这么久，才能点「确认掌握」。
export const SONG_MASTERY_MINUTES = 30;
