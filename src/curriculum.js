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

export const fretboardPatterns = [
  { name: '单弦 1–2–3–4', minutes: 0, fingers: [1, 2, 3, 4], strings: [3], tip: '每拍一个音，手指落在品丝后方。' },
  { name: '跨弦往返', minutes: 25, fingers: [1, 2, 3, 4], strings: [4, 3, 2, 3], tip: '换弦时拍子继续走。' },
  { name: '交替 1–3–2–4', minutes: 70, fingers: [1, 3, 2, 4], strings: [4, 3, 2, 3], tip: '避免邻指跟着抬得太高。' },
  { name: '交替 1–2–4–3', minutes: 110, fingers: [1, 2, 4, 3], strings: [4, 3, 2, 3], tip: '小指落下后，再让无名指接上。' },
  { name: '换弦移动把位', minutes: 210, fingers: [1, 2, 3, 4], strings: [4, 3, 2], shift: true, tip: '每换一根弦，整只手移动一品。' },
  { name: '下行 4–3–2–1', minutes: 55, fingers: [4, 3, 2, 1], strings: [2, 3, 4], tip: '从小指起，练干净的反向落指。' },
  { name: '跳弦 1–4–2–3', minutes: 155, fingers: [1, 4, 2, 3], strings: [5, 3, 1, 3], tip: '跨过一根弦时保持右手动作小。' },
  { name: '八分蜘蛛练习', minutes: 320, fingers: [1, 3, 2, 4], strings: [4, 2, 3, 1], subdivision: 2, tip: '每拍两音，速度从新手档起。' },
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
export const chordRhythmPatterns = [
  ...baseRhythmPatterns,
  ...arpPatterns,
  ...phrasePatterns,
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
];

export const pickPatterns = [
  { name: '单弦下拨', minutes: 0, fingers: [1, 2, 3, 4], strings: [3], pick: 'down', tip: '拨片只探进弦一点，四分音符都用下拨。' },
  { name: '单弦交替拨', minutes: 70, fingers: [1, 2, 3, 4], strings: [3, 3], subdivision: 2, pick: 'alternate', tip: '按下、上交替，一拍两音。' },
  { name: '跨弦交替拨', minutes: 120, fingers: [1, 2, 3, 4], strings: [4, 3, 2, 3], subdivision: 2, pick: 'alternate', tip: '换弦后继续原来的下上顺序。' },
  { name: '跳弦交替拨', minutes: 240, fingers: [1, 3, 2, 4], strings: [5, 3, 1, 3], subdivision: 2, pick: 'alternate', tip: '跨弦时保留拍点，先求清楚再加速。' },
];

export const defaultSong = 'internationale-fingerstyle';
// track：计入哪条技能线；tier：难度 1–10，对应等级考核里的「难度 ≤ N」。
// 站内可跟练的曲目 playable: true；其他曲目用「计时练习」，配合自己的谱子练。
// 只收录和弦与练习要点，不收录歌词与受版权保护的谱面。
// 站内谱来自有谱么（scripts/add-yopu.mjs 导入）；还没导入的曲子，「找谱」直接打开有谱么搜索。
const find = title => `https://yopu.co/explore#q=${encodeURIComponent(title.replace(/（.*?）| · .*$/g, ''))}`;
export const songs = [
  ...beginnerSongs,
  { id: 'happy-new-year-intermediate', track: 'finger', tier: 4, title: '新年好 · 中级指弹', artist: '儿歌', key: 'E♭', bpm: 120, capo: 3, skill: '50 小节 · 3/4 拍', playable: true, url: 'https://guistudy.com/tabs/1sdiiPoZEvI' },
  { id: 'twinkle-intermediate', track: 'sing', tier: 4, title: '小星星 · 中级弹唱', artist: '儿歌', key: 'G', bpm: 90, skill: '25 小节 · 4/4 拍', playable: true, url: 'https://guistudy.com/tabs/1sdiPfZz9lI' },
  { id: 'ode-to-joy-d', track: 'finger', tier: 4, title: '欢乐颂 · D 调指弹', artist: '贝多芬', key: 'D', bpm: 105, capo: 2, skill: '30 小节 · 4/4 拍', playable: true, url: 'https://guistudy.com/tabs/1yDF23h9vKz' },
  { id: 'two-tigers-a', track: 'sing', tier: 4, title: '两只老虎 · A 调弹唱', artist: '儿歌', key: 'A', bpm: 130, skill: '29 小节 · 4/4 拍', playable: true, url: 'https://guistudy.com/tabs/1yDEeKaAKgO' },
  { id: 'happy-birthday-fingerstyle', track: 'finger', tier: 4, title: '生日快乐 · 指弹', artist: '儿歌', key: 'C', bpm: 90, skill: '17 小节 · 3/4 拍', playable: true, url: 'https://guistudy.com/tabs/1zgXkbpFmbq' },
  { id: 'summer-polaroids', track: 'sing', tier: 5, title: '夏日最美的三十张拍立得相片', artist: '椅子乐团', key: 'C', bpm: 84, skill: '23 小节 · 弹唱', playable: true, url: 'https://guistudy.com/tabs/1H9S6vMN3' },
  { id: 'jingle-bells', sourceBpm: 115, track: 'finger', tier: 3, title: '铃儿响叮当', artist: '詹姆斯·皮尔彭特', skill: 'G 调指弹 · 旋律与低音 · 浪淘沙编配', playable: true, url: 'https://yopu.co/view/aPea8vGP' },
  // 指弹
  { id: 'end-of-world-chords', track: 'finger', tier: 5, title: 'The End of the World · 原版指弹', artist: 'Skeeter Davis', key: 'C', bpm: 120, skill: '标准调弦 · 36 小节 · 12/8 拍', playable: true, url: 'https://guistudy.com/tabs/oOFJjnKH' },
  { id: 'canon-c', track: 'finger', tier: 3, title: '卡农 · C 调指弹', artist: '帕赫贝尔', key: 'C', bpm: 73, skill: '41 小节 · C 调指弹', playable: true, url: 'https://guistudy.com/tabs/1sdixfUd4Vc' },
  { id: 'kikujiro-chords', track: 'finger', tier: 5, title: '菊次郎的夏天 · 原版指弹', artist: '久石让', key: 'C', bpm: 80, capo: 2, skill: '标准调弦 · 31 小节 · 指弹独奏', playable: true, url: 'https://guistudy.com/tabs/1sdcCptozVA' },
  { id: 'creep-chords', track: 'finger', tier: 5, title: 'Creep · Gabriella Quevedo 指弹', artist: 'Radiohead', key: 'C', bpm: 109, skill: '标准调弦 · 44 小节 · 指弹独奏', playable: true, url: 'https://guistudy.com/tabs/21kHlzJliCH' },
  { id: 'red-river', track: 'finger', tier: 2, title: '红河谷', artist: '传统民歌', skill: '4/4 弱起、单音时值与 D / G / A 和弦图', playable: true, url: 'https://yopu.co/view/BXjDoVBp' },
  { id: 'ode-to-joy', track: 'finger', tier: 1, title: '欢乐颂', artist: '贝多芬（公有领域）', skill: '只用 1、2 弦前三品的单音旋律，站内编配', playable: true, url: 'https://www.guitarnick.com/ode-to-joy-easy-guitar-song-beginners-tab.html' },
  { id: 'scarborough', track: 'finger', tier: 4, title: '斯卡布罗集市', artist: '英国民谣（公有领域）', chords: 'Am G Am C D Am', skill: '3/4 拍分解与旋律，蒋志军编配简化版', playable: true, url: 'https://yopu.co/view/kP22W9oP' },
  { id: 'rising-sun', track: 'finger', tier: 4, title: '日升之屋 House of the Rising Sun', artist: '美国民谣（公有领域）', chords: 'Am C D F E', skill: '6/8 分解和弦，经典入门指弹', url: find('日升之屋 House of the Rising Sun') },
  { id: 'internationale-fingerstyle', track: 'finger', tier: 5, title: '国际歌 · 指弹版', artist: '用户提供的吉他谱', skill: '从弱起开始，练主旋律和分解伴奏', playable: true },
  { id: 'greensleeves', track: 'finger', tier: 5, title: '绿袖子 Greensleeves', artist: '英国民谣（公有领域）', skill: '小调旋律与低音，3/4 拍', url: find('绿袖子 Greensleeves') },
  { id: 'cong-cong', track: 'finger', tier: 6, title: '匆匆那年', artist: '用户提供的指弹谱', course: 'barre', minutes: 150, skill: '封闭和弦与三拍子分解和弦与旋律', playable: true },
  { id: 'dust-in-wind', track: 'finger', tier: 6, title: 'Dust in the Wind', artist: 'Kansas', skill: 'Travis 交替低音的经典曲', url: find('Dust in the Wind') },
  { id: 'sound-of-silence-fs', track: 'finger', tier: 7, title: '寂静之声 · G♭ 调指弹', artist: 'Simon & Garfunkel', key: 'G♭', bpm: 98, capo: 4, skill: '35 小节 · 指弹独奏', playable: true, url: 'https://guistudy.com/tabs/1yDEi3rGxRY' },
  { id: 'castle-in-the-sky-easy', track: 'finger', tier: 5, title: '天空之城 · 简化版', artist: '久石让', skill: '经典指弹入门，旋律加分解', playable: true, url: 'https://yopu.co/view/6PMz3Lop' },
  { id: 'castle-in-the-sky', track: 'finger', tier: 7, title: '天空之城', artist: '久石让', skill: '完整指弹版', playable: true, url: 'https://yopu.co/view/7Xr5d8R1' },
  { id: 'romance', track: 'finger', tier: 7, title: '爱的罗曼史（前段）', artist: '西班牙民谣（公有领域）', skill: '三连音分解与旋律保持', url: find('爱的罗曼史（前段）') },
  { id: 'tears-in-heaven', track: 'finger', tier: 8, title: 'Tears in Heaven', artist: 'Eric Clapton', skill: '卢家宏版：旋律、低音与和弦的平衡', playable: true, url: 'https://yopu.co/view/41WEge2P' },
  { id: 'blackbird', track: 'finger', tier: 8, title: 'Blackbird', artist: 'The Beatles', skill: '双音拨弦与换把', url: find('Blackbird') },
  { id: 'city-of-stars', track: 'finger', tier: 9, title: 'City of Stars', artist: 'Ryan Gosling / Emma Stone', key: 'F', bpm: 100, capo: 3, skill: '标准调弦 · 37 小节 · 原版指弹', playable: true, url: 'https://guistudy.com/tabs/oOEreaaO' },
  { id: 'shape-of-my-heart', track: 'finger', tier: 9, title: 'Shape of My Heart', artist: 'Sting', skill: '分解琶音与小调色彩，《这个杀手不太冷》片尾曲', url: find('Shape of My Heart') },
  { id: 'por-una-cabeza', track: 'finger', tier: 10, title: '一步之遥', artist: 'Carlos Gardel', skill: '2/4 拍 · 重音与旋律伴奏平衡', playable: true, url: 'https://yopu.co/view/aPelG2LX' },
  { id: 'phantom', track: 'finger', tier: 10, title: '歌剧魅影', artist: 'Andrew Lloyd Webber', skill: '换把和动态对比', url: find('歌剧魅影') },
  // 弹唱
  { id: 'horse-no-name', track: 'sing', tier: 2, title: 'A Horse with No Name', artist: 'America', chords: 'Em D6/9', skill: '全曲两个和弦，专心让右手不停', url: find('A Horse with No Name') },
  { id: 'stand-by-me', track: 'sing', tier: 3, title: 'Stand By Me', artist: 'Ben E. King', chords: 'G Em C D', skill: 'I–vi–IV–V 经典进行', url: find('Stand By Me') },
  { id: 'let-it-be', track: 'sing', tier: 4, title: 'Let It Be', artist: 'The Beatles', chords: 'C G Am F', skill: 'F 可先用 Fmaj7 代替', url: find('Let It Be') },
  { id: 'hallelujah', track: 'sing', tier: 5, title: 'Hallelujah', artist: 'Leonard Cohen', chords: 'C Am F G E', skill: '6/8 拍分解弹唱', url: find('Hallelujah') },
  { id: 'sound-of-silence', track: 'sing', tier: 5, title: '寂静之声 · E 调弹唱', artist: 'Simon & Garfunkel', key: 'E', bpm: 100, capo: 4, skill: '39 小节 · 弹唱', playable: true, url: 'https://guistudy.com/tabs/1H9Wy3MCT' },
  { id: 'yi-wan-ci', track: 'sing', tier: 5, title: '一万次悲伤', artist: '逃跑计划', skill: '扫弦弹唱，段落动态', playable: true, url: 'https://yopu.co/view/gXg8vAKP' },
  { id: 'shijiazhuang', track: 'sing', tier: 6, title: '杀死那个石家庄人', artist: '万能青年旅店', key: 'D', bpm: 93, capo: 2, skill: '25 小节 · 弹唱', playable: true, url: 'https://guistudy.com/tabs/1sdcerSC90S' },
  { id: 'september', track: 'finger', tier: 6, title: 'Wake Me Up When September Ends', artist: 'Green Day', key: 'C', bpm: 105, skill: '标准调弦 · 55 小节 · 指弹独奏', playable: true, url: 'https://guistudy.com/tabs/HXqA1yTt' },
  { id: 'wonderwall', track: 'sing', tier: 7, title: 'Wonderwall', artist: 'Oasis', chords: 'Em7 G Dsus4 A7sus4 Cadd9', skill: '无名指小指全程不动（锚定指），十六分扫弦', url: find('Wonderwall') },
  { id: 'oasis', track: 'sing', tier: 7, title: 'Don’t Look Back in Anger', artist: 'Oasis', skill: '完整伴奏和段落动态', url: find('Don’t Look Back in Anger') },
  { id: 'hotel-california', track: 'sing', tier: 9, title: 'Hotel California', artist: 'Eagles', chords: 'Bm F♯ A E G D Em F♯', skill: '横按和弦进行与分解', url: find('Hotel California') },
  // 扫弦 · 电吉他
  { id: 'internationale', track: 'strum', tier: 3, title: '国际歌 · 扫弦版', artist: '用户提供的吉他谱', skill: '看原谱，逐小节听示范和跟弹', playable: true },
  { id: 'come-as-you-are', track: 'strum', tier: 4, title: 'Come as You Are', artist: 'Nirvana', skill: '先练主 riff 的交替拨和换弦', url: find('Come as You Are') },
  { id: 'come-together', track: 'strum', tier: 6, title: 'Come Together', artist: 'The Beatles', skill: '练电吉他声部的节奏与留白', url: find('Come Together') },
  { id: 'adored', track: 'strum', tier: 6, title: 'I Wanna Be Adored', artist: 'The Stone Roses', skill: '练主 riff、延音和重复段稳定度', url: find('I Wanna Be Adored') },
  { id: 'teen-spirit', track: 'strum', tier: 7, title: 'Smells Like Teen Spirit', artist: 'Nirvana', skill: '强力和弦、闷音与段落动态', url: find('Smells Like Teen Spirit') },
  { id: 'roses', track: 'strum', tier: 10, title: 'I Am the Resurrection', artist: 'The Stone Roses', skill: '先弹主歌，再分段处理尾奏', url: find('I Am the Resurrection') },
];
export const TRACK_LABEL = { finger: '指弹', sing: '弹唱', strum: '扫弦 · 电吉他' };
// 计时练习满这么久，才能点「确认掌握」。
export const SONG_MASTERY_MINUTES = 30;
