// 阶段 S · 风格补全（见 CURRICULUM-ROADMAP.md 第 7 节）：放克与灵魂乐、爵士与波萨诺瓦、金属、迷幻与调式摇滚、弗拉门戈入门。
// 所有练习 riff、律动、乐句都是站内自编的；起源课只写能核对的年代、地名、人名。
// 写法同 study-advanced.js：一页一句话，大字不超过 30 个字；带 chord 画面的页，示范音和 lessons.js 指型逐音一致。
import { PSYCH, PSYCH_LINE, PSYCH_TAB } from './study-styles.js';

const quiz = (q, options, answer, why) => ({ quiz: { q, options, answer, why } });
const tryIt = (big, small, extra = {}) => ({ label: '试一试', big, small, ...extra });
const each = (count, step = 1) => Array.from({ length: count }, (_, i) => i * step);
const OPEN = { 1: 64, 2: 59, 3: 55, 4: 50, 5: 45, 6: 40 };
const tabLine = (marks, step = .5, length = .45) => ({ notes: marks.map(([string, fret]) => [OPEN[string + 1] + fret]), beats: each(marks.length, step), lengths: Array(marks.length).fill(length) });
const run = (list, step = 1.5) => ({ notes: list, beats: each(list.length, step), lengths: Array(list.length).fill(step * .9) });
const one = chord => ({ notes: [chord], beats: [0], lengths: [2.5] });
const T = 2 / 3; // 摇摆：一拍分三份，后半拍落在第 3 份
const EIGHTHS = ['1', '&', '2', '&', '3', '&', '4', '&'];
const SIXTEENTHS = ['1', 'e', '&', 'a', '2', 'e', '&', 'a'];
const DIST = { drive: 'distortion' };
/** 把若干 [音, 拍, 长] 合成一段声音，按时间排好 */
const events = list => {
  const sorted = [...list].sort((a, b) => a[1] - b[1]);
  return { notes: sorted.map(e => e[0]), beats: sorted.map(e => e[1]), lengths: sorted.map(e => e[2]) };
};

// 和弦的音（从低到高），和 lessons.js 的指型一致
const D = [50, 57, 62, 66], Am = [45, 52, 57, 60, 64], G = [43, 47, 50, 55, 59, 67], F = [41, 48, 53, 57, 60, 65];
const E = [40, 47, 52, 56, 59, 64], C9 = [48, 52, 58, 62, 67], B9 = C9.map(midi => midi - 1);
const C9_TOP = [58, 62, 67];
const Am7 = [45, 52, 55, 60, 64], Dm7 = [50, 57, 60, 65], Cmaj7 = [48, 52, 55, 59, 64], G7 = [43, 47, 50, 55, 59, 65];
const S_GMAJ7 = [43, 54, 59], S_G7 = [43, 53, 59], S_GM7 = [43, 53, 58], S_DM7 = [50, 60, 65], S_CMAJ7 = [48, 59, 64];
const MUTE = [52, 55]; // 闷音「嚓」：左手轻搭，只出一点点声
// Drop D：第 6 弦调到 D（38）。低三根弦一根手指横按
const dropPower = fret => [38 + fret, 45 + fret, 50 + fret];

// 放克：十六分闷音里夹两下和弦
const SCRATCH = (() => {
  const chordAt = new Set([0, 3]);
  return events(each(8).map(i => chordAt.has(i) ? [C9_TOP, i * .25, .2] : [MUTE, i * .25, .05]));
})();
// 单音线：音之间夹闷音（用敲击声代替），画面上闷音停在前一个音
const FUNK_LINE = [[5, 0], [5, 3], [5, 5], [5, 0], [4, 2], [5, 3]];
const FUNK_LINE_AT = [0, .75, 1.5, 2, 2.75, 3.5];
const FUNK_HITS = [.25, .5, 1, 1.25, 1.75, 2.25, 2.5, 3, 3.25, 3.75];
const funkLine = () => {
  const sound = { ...tabLine(FUNK_LINE, 1, .2), beats: FUNK_LINE_AT, hits: FUNK_HITS };
  const steps = [...FUNK_LINE_AT, ...FUNK_HITS].sort((a, b) => a - b);
  const sync = steps.map(at => FUNK_LINE_AT.filter(start => start <= at).length - 1);
  return { sound, sync };
};
// 灵魂乐：D 和弦在 2、4 拍短切，第 4 拍后面一个小装饰
const SOUL_FILL = [[0, 0], [0, 2], [1, 3], [0, 2]];
const SOUL_GROOVE = events([[D, 1, .15], [D, 3, .15], [D, 5, .15], [[64], 6.5, .2], [[66], 6.75, .2], [[62], 7, .2], [[66], 7.5, .4]]);

// 爵士：2-5-1 走动低音和乐句
const WALK = events([[50, 0], [53, 1], [57, 2], [54, 3], [55, 4], [59, 5], [62, 6], [59, 7], [60, 8], [64, 9], [67, 10], [64, 11]].map(([n, at]) => [[n], at, .85]));
const CHARLESTON = events([[S_DM7, 0, .3], [S_DM7, 1 + T, .3], [S_G7, 4, .3], [S_G7, 5 + T, .3], [S_CMAJ7, 8, .3], [S_CMAJ7, 9 + T, 1.5]]);
const JAZZ_LINE = events([[[55], 0, .6], [[59], T, .3], [[62], 1, .6], [[65], 1 + T, .3], [[63], 2, .6], [[64], 2 + T, 1.8]]);
// 波萨：拇指 1、3 拍低音，手指在切分位置弹和弦（一种常用的简化型）
const bossaBar = (bass, chord, start = 0) => [[[bass], start, 1.8], [chord.slice(-3), start, .5], [chord.slice(-3), start + 1.5, .5], [[bass + 7], start + 2, 1.8], [chord.slice(-3), start + 3, .5]];
const BOSSA_AM7 = events(bossaBar(45, Am7));
const BOSSA_SONG = events([...bossaBar(48, Cmaj7, 0), ...bossaBar(45, Am7, 4), ...bossaBar(50, Dm7, 8), ...bossaBar(43, G7, 12)]);
// 金属：疾驰节奏「哒—哒哒」，闷音低音 E
const GALLOP = { notes: Array(6).fill([40]), beats: [0, .5, .75, 1, 1.5, 1.75], lengths: Array(6).fill(.2), fx: DIST };
const METAL_SEATS = { seats: ['哒', '哒', '哒', 'F5', '哒', '哒', '哒', 'G5'] };
const METAL_RIFF = {
  notes: [[38], [38], [38], dropPower(3), [38], [38], [38], dropPower(5)],
  beats: [0, .5, .75, 1, 2, 2.5, 2.75, 3], lengths: [.2, .2, .2, .9, .2, .2, .2, .9], fx: DIST,
};
// 迷幻：第 6 弦空弦 E 一直响，上面放「颜色音」
const DRONE = (line, fx = PSYCH) => ({ notes: [[40], ...line.map(([n]) => [n])], beats: [0, ...line.map(([, at]) => at)], lengths: [8, ...line.map(([, , len]) => len)], fx });
const DORIAN_LINE = [[52, 1, .9], [55, 2, .9], [61, 3, 1.8], [59, 5, .9], [57, 6, 1.8]];
const MIXO_LINE = [[52, 1, .9], [56, 2, .9], [62, 3, 1.8], [59, 5, .9], [57, 6, 1.8]];
// 弗拉门戈：轮扫是四根手指一根一根弹开
const RASGUEADO = { notes: Array(5).fill(E), beats: [0, .125, .25, .375, .5], lengths: [.15, .15, .15, .15, 2] };
const ANDALUSIAN = { notes: [Am, Am, G, G, F, F, E, E], beats: each(8), lengths: Array(8).fill(.8) };

const LESSONS = {
  // ---------- 灵魂乐 ----------
  'soul-origins': {
    title: '灵魂乐从哪来', requires: ['black-music', 'triad-sets'],
    cards: [
      { big: '灵魂乐：50、60 年代的美国黑人流行音乐', small: '教堂福音歌的唱法，加上节奏布鲁斯的律动。' },
      { big: '两家唱片公司，两种声音', small: '底特律的摩城（Motown）更流行、更精致；孟菲斯的斯塔克斯（Stax）更粗、更南方。', visual: { seats: ['摩城', '斯塔克斯'], labels: ['底特律', '孟菲斯'] } },
      { big: '吉他不抢，在缝里说话', small: '柯蒂斯·梅菲尔德（Curtis Mayfield）、史蒂夫·克罗珀（Steve Cropper）都是这样：小和弦、小装饰。' },
      { label: '听一听', big: '2、4 拍短切，句尾一个小装饰', small: 'D 和弦。中间空出来的地方，留给人声。', sound: SOUL_GROOVE },
      { big: '后来的放克、R&B 都从这里长出来' },
      { big: '今天：新灵魂乐和 R&B', small: '90 年代起有了「新灵魂乐」（neo soul）；今天很多 R&B 歌手，还在用灵魂乐的唱法。' },
      quiz('灵魂乐的唱法主要来自哪里？', ['教堂福音歌', '欧洲歌剧'], 0, '福音歌的唱法加上节奏布鲁斯，就是灵魂乐。'),
    ],
  },
  'soul-fills': {
    title: '和弦装饰：在和弦形状里击弦', requires: ['soul-origins', 'legato', 'riff-double'],
    pitfalls: [['装饰一多，和弦就没了', '一小节最多一个装饰，其他时候老老实实按和弦。']],
    cards: [
      { big: '按着和弦，用一根手指击弦、勾弦', small: '和弦形状不散，装饰就挂在和弦上。' },
      { label: '听一听', big: 'D 和弦上的小装饰', small: '第 1 弦空弦击到 2 品，再落到第 2 弦 3 品，回到第 1 弦 2 品。', visual: { tab: SOUL_FILL }, sound: tabLine(SOUL_FILL, .25, .22) },
      { big: '拇指从上面勾住第 6 弦', small: '拇指按低音，四根手指腾出来做装饰。Hendrix 风格的伴奏常这么弹。' },
      { big: '三度、六度双音最好用', small: '两个音一起滑、一起击，比单音更「甜」。' },
      tryIt('D 和弦扫一下，再弹这个装饰', '扫完马上接装饰，最后回到 D。慢慢弹 8 遍。', { visual: { tab: SOUL_FILL }, sound: tabLine(SOUL_FILL, .5, .45) }),
      quiz('和弦装饰的原则是？', ['和弦形状不散，装饰挂在上面', '每拍都加装饰'], 0, '装饰是点缀，和弦才是主体。'),
    ],
  },
  'soul-groove': {
    title: '灵魂乐伴奏：短切和留白', requires: ['soul-fills', 'pop-mute-groove'],
    cards: [
      { big: '和弦只在 2、4 拍短促地切一下', small: '像军鼓一样，「嚓」一下就松。' },
      { big: '中间的空，留给人声和贝斯' },
      { big: '每两小节，句尾加一个小装饰', small: '装饰放在人声停下来的地方。' },
      { label: '听一听', big: '两小节：切、切、切，装饰', sound: SOUL_GROOVE },
      tryIt('D 和弦，2、4 拍短切，第二小节末尾加装饰', '节拍器 80，弹 8 小节。', { sound: SOUL_GROOVE }),
      quiz('灵魂乐伴奏，和弦主要落在？', ['第 2、4 拍，短促', '每一拍都扫满'], 0, '短切加留白，才有灵魂乐的弹性。'),
    ],
  },

  // ---------- 放克 ----------
  'funk-origins': {
    title: '放克从哪来', requires: ['soul-origins', 'sixteenth'],
    cards: [
      { big: '放克：60 年代中期的美国黑人音乐', small: '从灵魂乐、节奏布鲁斯长出来，詹姆斯·布朗（James Brown）把它推到最前面。' },
      { big: '重音在「一」：第 1 拍最重', small: '乐手常说 on the one：整支乐队一起砸在每小节第 1 拍。' },
      { big: '每件乐器都在打节奏', small: '贝斯、吉他、管乐都像鼓，旋律反而少。' },
      { big: '吉他：短、脆、一直在十六分上', small: '詹姆斯·布朗的吉他手吉米·诺伦（Jimmy Nolen）那种短切，被叫做「鸡爪」。' },
      { label: '听一听', big: '十六分闷音里，夹两下和弦', small: '「嚓嚓」是闷音，响亮的两下是和弦。', visual: { seats: SIXTEENTHS }, sound: SCRATCH },
      { big: '后来的迪斯科、嘻哈都借它的节奏' },
      { big: '今天的放克：藏在舞曲和嘻哈里', small: '很多嘻哈歌采样老放克唱片；流行舞曲里那种十六分切音吉他，用的就是放克的手法。' },
      quiz('放克的重音最重在哪？', ['每小节第 1 拍', '每小节最后一拍'], 0, 'on the one：一起砸在第 1 拍。'),
    ],
  },
  'funk-scratch': {
    title: '闷音十六分：手一直摆', requires: ['funk-origins', 'palm-mute', 'pick-strum'],
    pitfalls: [['和弦一响，右手就停', '右手永远十六分在摆，只是左手决定哪一下出和弦。']],
    cards: [
      { big: '右手一直十六分：下上下上', small: '不管出不出和弦，手腕都不停。' },
      { big: '左手放松搭在弦上：扫出来是「嚓」', small: '不按到品丝，只把弦闷住。' },
      { big: '左手一按，「嚓」就变成和弦', small: '按一瞬间马上松，声音才短、才脆。' },
      { label: '听一听', big: '两拍：第 1 下和第 4 下出和弦', visual: { seats: SIXTEENTHS }, sound: SCRATCH },
      { big: '闷音轻，和弦重', small: '轻重分开，律动才出来。' },
      tryIt('C9 高三根弦，第 1、4 下出和弦', '其余全是闷音。节拍器 70，弹 2 分钟手不停。', { visual: { seats: SIXTEENTHS }, sound: SCRATCH }),
      quiz('闷音十六分时，右手应该？', ['一直摆，不出声也空扫', '只在出和弦时动'], 0, '手一停，律动就断了。'),
    ],
  },
  'funk-ninth': {
    title: '九和弦切音', requires: ['funk-scratch', 'extended-chords'],
    cards: [
      { big: 'C9：放克最爱的和弦', small: '一个和弦弹一整段，靠节奏变化撑起来。', visual: { chord: 'C9' }, sound: one(C9) },
      { big: '只扫高三根弦，更脆', small: '第 3、2、1 弦的第 3 品：B♭、D、G。', sound: one(C9_TOP) },
      { big: '按一瞬间就松：切音', small: '左手松开，弦马上闷掉。' },
      { label: '听一听', big: '从低一品滑进来：B9 → C9', small: '整个形状先在低一品，马上滑到原位。放克里非常常见。', visual: { seats: ['B9', 'C9'] }, sound: { notes: [B9, C9], beats: [0, .25], lengths: [.2, 1.5] } },
      tryIt('C9 切音：第 1、4 下出和弦', '其余闷音。每两小节加一次「低一品滑进来」。', { visual: { seats: SIXTEENTHS }, sound: SCRATCH }),
      quiz('放克里 C9 常怎么用？', ['一个和弦弹一整段，靠节奏', '一拍换一个和弦'], 0, '放克的变化在节奏里，不在和弦里。'),
    ],
  },
  'funk-single': {
    title: '单音线：像贝斯一样的吉他', requires: ['funk-scratch', 'pick-mute', 'penta-box1'],
    pitfalls: [['闷音的时候左手按实了', '闷音只是轻搭，按实了就成了一个音。']],
    cards: [
      { big: '低音弦上的几个音，中间夹闷音', small: '吉他像贝斯一样走，但更短、更跳。' },
      { label: '听一听', big: '第 6、5 弦上的一条单音线', small: 'E、G、A、E、B、G。中间的「嗒」是闷音。', visual: { tab: FUNK_LINE }, ...funkLine() },
      { big: '闷音：左手松开，右手照拨', small: '出来的是没有音高的「嗒」，填满十六分的空。' },
      { big: '右手还是十六分一直摆', small: '音在哪一下出，由左手按不按决定。' },
      tryIt('慢速弹这条单音线', '节拍器 60，先只弹音，再加闷音。', { visual: { tab: FUNK_LINE }, ...funkLine() }),
      quiz('单音线里的「嗒」是怎么弹的？', ['左手轻搭不按实，右手照拨', '右手拍面板'], 0, '闷音让十六分一直有声，律动才连续。'),
    ],
  },
  'funk-groove': {
    title: '一段完整的放克律动', requires: ['funk-ninth', 'funk-single'],
    cards: [
      { big: '站内自编：前两小节切音，后两小节单音线', visual: { seats: ['C9 切音', 'C9 切音', '单音线', '单音线'] } },
      { label: '听一听', big: '切音部分', visual: { seats: SIXTEENTHS }, sound: SCRATCH },
      { label: '听一听', big: '单音线部分', visual: { tab: FUNK_LINE }, ...funkLine() },
      { big: '第 1 拍一定要砸实', small: '其他地方可以轻，第 1 拍和鼓、贝斯一起落。' },
      { big: '少就是多', small: '十六分里挑几下出声，留下的空就是律动。' },
      tryIt('四小节连起来，循环 4 遍', '节拍器 80。录下来听：第 1 拍齐不齐？', { visual: { seats: SIXTEENTHS }, sound: SCRATCH }),
      quiz('放克律动最关键的是？', ['第 1 拍砸实，其他地方留空', '每个十六分都弹响'], 0, '空和重音一起，才是放克。'),
    ],
  },

  // ---------- 爵士 ----------
  'jazz-origins': {
    title: '爵士从哪来', requires: ['black-music', 'blues-shuffle'],
    cards: [
      { big: '爵士：20 世纪初，美国新奥尔良', small: '布鲁斯、拉格泰姆、铜管乐队的音乐混在一起。' },
      { big: '30 年代：摇摆乐和大乐队', small: '人们跟着跳舞。吉他一拍一下扫和弦，守住节奏。' },
      { big: '电吉他走到台前', small: '1939 年前后，查理·克里斯蒂安（Charlie Christian）用电吉他弹单音独奏，像管乐手一样。' },
      { big: '40 年代：比波普', small: '更快、和弦更多、即兴更复杂，是给人听的，不是给人跳的。' },
      { big: '两样东西最要紧：摇摆和即兴' },
      { label: '听一听', big: '摇摆八分：前长后短', small: '一句爵士味的小乐句，最后落在和弦音上。', sound: JAZZ_LINE },
      { big: '今天的爵士：在学院里，也在跨界', small: '世界各地的音乐学院都教爵士；新一代乐手把它和嘻哈、电子、流行混在一起。' },
      quiz('爵士最早出现在哪？', ['美国新奥尔良', '英国伦敦'], 0, '新奥尔良是爵士的发源地。'),
    ],
  },
  'jazz-chords': {
    title: '爵士和弦：只按三个音', requires: ['jazz-origins', 'extended-chords', 'barre'],
    pitfalls: [['想把六根弦都按响', '骨架和弦只要三个音，其他弦用手指闷住。']],
    cards: [
      { big: '爵士和弦常常只留三个音', small: '根音、三音、七音，叫「骨架和弦」。五音不要也行。' },
      { big: 'Gmaj7：大七和弦', small: '第 6 弦 3 品 G，第 4 弦 4 品 F♯，第 3 弦 4 品 B。', visual: { chord: 'Gmaj7 (骨架)' }, sound: one(S_GMAJ7) },
      { big: 'G7：属七和弦', small: '七音从 F♯ 落到 F，第 4 弦退回 3 品。', visual: { chord: 'G7 (骨架)' }, sound: one(S_G7) },
      { big: 'Gm7：小七和弦', small: '三音再从 B 落到 B♭，第 3 弦也退回 3 品。', visual: { chord: 'Gm7 (骨架)' }, sound: one(S_GM7) },
      { label: '听一听', big: '依次弹：Gmaj7、G7、Gm7', small: '每次只动一根手指，性质就变了。', visual: { seats: ['Gmaj7', 'G7', 'Gm7'] }, sound: run([S_GMAJ7, S_G7, S_GM7]) },
      tryIt('Gmaj7、G7、Gm7 来回弹', '每个扫 4 下，其他弦闷住。', { visual: { seats: ['Gmaj7', 'G7', 'Gm7'] }, sound: run([S_GMAJ7, S_G7, S_GM7], 2) }),
      quiz('骨架和弦留哪三个音？', ['根音、三音、七音', '根音、五音、八度'], 0, '三音、七音决定和弦的性质。'),
    ],
  },
  'two-five-one': {
    title: '2-5-1：爵士最常见的进行', requires: ['jazz-chords', 'diatonic'],
    cards: [
      { big: 'C 大调的 2、5、1 级：Dm7、G7、Cmaj7', small: '几乎每首爵士标准曲里都有它。' },
      { big: 'Dm7：根音在第 5 弦 5 品', visual: { chord: 'Dm7 (骨架)' }, sound: one(S_DM7) },
      { big: 'Cmaj7：根音在第 5 弦 3 品', visual: { chord: 'Cmaj7 (骨架)' }, sound: one(S_CMAJ7) },
      { label: '听一听', big: 'Dm7 → G7 → Cmaj7', small: '中间的 G7 用上一节的骨架和弦。', visual: { seats: ['Dm7', 'G7', 'Cmaj7'] }, sound: run([S_DM7, S_G7, S_CMAJ7], 2) },
      { big: '手几乎不动', small: '每次只挪一两根手指：Dm7 的 C 落到 G7 的 B，再到 Cmaj7 的 B。' },
      tryIt('2-5-1 循环 8 遍', '每个和弦扫 4 下，换的时候手指只挪最近的路。', { visual: { seats: ['Dm7', 'G7', 'Cmaj7'] }, sound: run([S_DM7, S_G7, S_CMAJ7], 2) }),
      quiz('C 大调的 2-5-1 是？', ['Dm7、G7、Cmaj7', 'C、F、G'], 0, '2 级 Dm7，5 级 G7，1 级 Cmaj7。'),
    ],
  },
  'jazz-comp': {
    title: '爵士伴奏：查尔斯顿节奏', requires: ['two-five-one', 'syncopation'],
    cards: [
      { big: '伴奏：给独奏者垫和弦，不抢', small: '爵士里叫 comping：短、少、给空间。' },
      { big: '查尔斯顿：第 1 拍和第 2 拍的「&」', small: '一小节只弹两下，第二下是摇摆的后半拍。', visual: { seats: EIGHTHS, on: [0, 3] } },
      { label: '听一听', big: '2-5-1 上的查尔斯顿', small: '每个和弦两下，短促。', visual: { seats: ['Dm7', 'G7', 'Cmaj7'] }, sound: CHARLESTON, sync: [0, 0, 1, 1, 2, 2] },
      { big: '和弦短，像管乐手吹一下', small: '弹完左手马上放松，让它停。' },
      { big: '熟了就打乱：有时只弹反拍', small: '独奏者越密，你越少。' },
      tryIt('2-5-1 循环，用查尔斯顿节奏', '节拍器 100，脚踩 2、4 拍。', { visual: { seats: ['Dm7', 'G7', 'Cmaj7'] }, sound: CHARLESTON, sync: [0, 0, 1, 1, 2, 2] }),
      quiz('爵士伴奏最重要的是？', ['短、少、给独奏者空间', '和弦越满越好'], 0, '伴奏是对话里的回应，不是独白。'),
    ],
  },
  'walking-bass': {
    title: '走动低音：一拍一个音', requires: ['two-five-one', 'scale'],
    cards: [
      { big: '走动低音：一拍一个音，像在散步', small: '一把吉他也能自己弹出贝斯线。' },
      { big: '第 1 拍落根音', small: 'Dm7 落 D，G7 落 G，Cmaj7 落 C。' },
      { big: '最后一拍靠近下一个和弦', small: '用比目标音低半音的音「靠过去」。' },
      { label: '听一听', big: '2-5-1 上的走动低音', small: 'D F A F♯ | G B D B | C E G E。F♯ 靠近 G，B 靠近 C。', sound: WALK },
      tryIt('跟着示范弹这三小节', '一拍一个音，节拍器 80，像走路一样均匀。', { sound: WALK }),
      quiz('走动低音的最后一拍常放什么？', ['靠近下一个和弦根音的音', '随便一个音'], 0, '半音靠近，耳朵自然被带到下一个和弦。'),
    ],
  },
  'jazz-line': {
    title: '爵士乐句：和弦音加半音', requires: ['walking-bass', 'chord-tones'],
    cards: [
      { big: '爵士独奏靠和弦音', small: '在每个和弦上，先把它的四个音弹清楚。' },
      { big: '再用半音「靠近」目标音', small: '从低半音或高半音滑进和弦音，就有爵士味。' },
      { label: '听一听', big: 'G7 的琶音，再半音落到 C 和弦的 E', small: 'G、B、D、F，然后 E♭ 滑进 E。', sound: JAZZ_LINE },
      { big: '用摇摆八分', small: '前长后短，重音放在后半拍上。' },
      tryIt('弹这句，最后落在 E', '慢速，摇摆八分。落音长一点。', { sound: JAZZ_LINE }),
      quiz('爵士乐句里的半音常用来？', ['靠近下一个和弦音', '代替和弦音'], 0, '半音是路，和弦音是目的地。'),
    ],
  },

  // ---------- 波萨诺瓦 ----------
  'bossa-origins': {
    title: '波萨诺瓦从哪来', requires: ['jazz-origins', 'fingerstyle'],
    cards: [
      { big: '50 年代末，巴西里约热内卢', small: '桑巴的节奏，配上酷派爵士的和弦。' },
      { big: '若昂·吉尔贝托：轻声唱，吉他轻轻弹', small: '若昂·吉尔贝托（João Gilberto）的吉他弹法，成了波萨诺瓦的标准。' },
      { big: '安东尼奥·卡洛斯·裘宾写了很多名曲', small: '裘宾（Tom Jobim）的歌和弦丰富、旋律柔和。' },
      { big: '60 年代传到美国，和爵士乐手合作大红' },
      { big: '尼龙弦，轻、软、慢慢摇' },
      { label: '听一听', big: '拇指低音，手指在切分上点和弦', sound: BOSSA_AM7 },
      { big: '今天的波萨诺瓦：咖啡馆里的常客', small: '它常被当成轻松的背景音乐；很多流行歌也会被翻成波萨版本。' },
      quiz('波萨诺瓦来自哪里？', ['巴西', '西班牙'], 0, '巴西里约热内卢，50 年代末。'),
    ],
  },
  'bossa-pattern': {
    title: '波萨节奏：拇指稳、手指跳', requires: ['bossa-origins', 'syncopation'],
    pitfalls: [['手指一切分，拇指就乱', '先只弹拇指，稳了再加手指。拇指是节拍器。']],
    cards: [
      { big: '拇指：第 1、3 拍弹低音', small: '根音和五音交替，像心跳一样稳。' },
      { big: '手指：和弦落在切分的位置', small: '这里用一种常见的简化型：第 1 拍、第 2 拍的「&」、第 4 拍。' },
      { label: '听一听', big: 'Am7：一小节', visual: { seats: EIGHTHS }, sound: BOSSA_AM7, sync: [0, 3, 4, 6] },
      { big: '轻：手指几乎贴着弦', small: '不是扫，是点。音量很小。' },
      tryIt('Am7 循环这一小节，2 分钟', '先只弹拇指 1 分钟，再加手指。', { visual: { seats: EIGHTHS }, sound: BOSSA_AM7, sync: [0, 3, 4, 6] }),
      quiz('波萨诺瓦里，拇指的任务是？', ['稳稳地弹低音', '跟着手指一起切分'], 0, '拇指稳，手指才能自由地跳。'),
    ],
  },
  'bossa-song': {
    title: '一段波萨伴奏', requires: ['bossa-pattern', 'jazz-chords'],
    cards: [
      { big: '站内自编：Cmaj7、Am7、Dm7、G7', small: '一小节一个和弦，都是开放的七和弦。', visual: { seats: ['Cmaj7', 'Am7', 'Dm7', 'G7'] } },
      { label: '听一听', big: '四小节波萨伴奏', visual: { seats: ['Cmaj7', 'Am7', 'Dm7', 'G7'] }, sound: BOSSA_SONG, sync: [0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3] },
      { big: '换和弦时节奏型不变', small: '只换左手，右手照常。' },
      { big: '唱的话，轻声唱', small: '像在耳边说话，不要用力。' },
      tryIt('四小节循环 4 遍', '节拍器 70。右手要轻，听得见旋律在上面。', { visual: { seats: ['Cmaj7', 'Am7', 'Dm7', 'G7'] }, sound: BOSSA_SONG, sync: [0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3] }),
      quiz('波萨伴奏换和弦时，右手节奏型？', ['不变', '每个和弦换一种'], 0, '律动统一，和弦的颜色才显出来。'),
    ],
  },

  // ---------- 金属 ----------
  'metal-origins': {
    title: '金属从哪来', requires: ['rock-origins', 'gain-types'],
    cards: [
      { big: '金属：60 年代末、70 年代初的英国', small: '黑色安息日（Black Sabbath）1970 年的唱片，常被当成起点。' },
      { big: '更重的失真，更低的调弦，更快的速度' },
      { big: '80 年代分出好多支', small: '英国重金属新浪潮、激流金属……后来又有更多。' },
      { big: '吉他是主角：riff 是整首歌的骨架' },
      { big: '越重，越要干净', small: '失真把每一点杂音都放大，不弹的弦必须闷住。' },
      { label: '听一听', big: '失真下的闷音：疾驰节奏', sound: GALLOP },
      { big: '今天的金属：分支多到数不清', small: '前卫金属、金属核等新分支不断出现；七弦、八弦吉他和更低的调弦也越来越常见。' },
      quiz('金属一般认为从哪里开始？', ['70 年代初的英国', '50 年代的美国乡村'], 0, '黑色安息日 1970 年的唱片常被当作起点。'),
    ],
  },
  'drop-d': {
    title: 'Drop D：一根手指的强力和弦', requires: ['metal-origins', 'alt-tuning', 'power-chord'],
    pitfalls: [['调完 Drop D 忘了调回来', '弹别的歌前，先把第 6 弦调回 E。']],
    cards: [
      { big: '把第 6 弦调低一个全音，到 D', small: '对着第 4 弦空弦 D，调到低一个八度。' },
      { big: '低三根弦，一根手指横按就是强力和弦', small: '空弦是 D5，按第 3 品是 F5，第 5 品是 G5。' },
      { label: '听一听', big: 'D5、F5、G5', small: '失真下，又低又厚。', visual: { seats: ['D5 · 空弦', 'F5 · 3 品', 'G5 · 5 品'] }, sound: { ...run([dropPower(0), dropPower(3), dropPower(5)]), fx: DIST } },
      { big: '换和弦只要整根手指平移', small: '比普通强力和弦快得多，所以重型音乐爱用。' },
      tryIt('Drop D：空弦、3 品、5 品，各 2 拍', '一根手指横按低三根弦。', { visual: { seats: ['D5', 'F5', 'G5'] }, sound: { ...run([dropPower(0), dropPower(3), dropPower(5)], 2), fx: DIST } }),
      quiz('Drop D 是把哪根弦调低？', ['第 6 弦，低一个全音', '第 1 弦，低半音'], 0, '第 6 弦从 E 调到 D。'),
    ],
  },
  gallop: {
    title: '疾驰节奏：哒—哒哒', requires: ['metal-origins', 'chug', 'sixteenth'],
    cards: [
      { big: '一个八分，加两个十六分', small: '「哒—哒哒」，像马在跑。' },
      { label: '听一听', big: '低音 E 闷音，两组疾驰', visual: { seats: ['哒', '哒', '哒', '哒', '哒', '哒'], labels: ['1', '&', 'a', '2', '&', 'a'] }, sound: GALLOP },
      { big: '全下拨更有力，下下上更快', small: '先用全下拨练，速度上不去再换。' },
      { big: '手掌一直压在琴桥边', small: '闷音不能松，松了就糊。' },
      tryIt('第 6 弦空弦，疾驰节奏 8 小节', '节拍器 80 起，失真音色。', { visual: { seats: ['哒', '哒', '哒', '哒', '哒', '哒'], labels: ['1', '&', 'a', '2', '&', 'a'] }, sound: GALLOP }),
      quiz('疾驰节奏是？', ['一个八分加两个十六分', '两个十六分加一个八分'], 0, '「哒—哒哒」，长的在前。'),
    ],
  },
  'metal-riff': {
    title: '重型 riff：闷音接强力和弦', requires: ['gallop', 'drop-d', 'noise-control'],
    pitfalls: [['和弦一响，其他弦跟着嗡', '左手不用的手指平放闷弦，右手掌随时准备压回去。']],
    cards: [
      { big: '站内自编：疾驰闷音，接一个强力和弦', small: 'Drop D 调弦。空弦疾驰，然后 3 品、5 品横按。' },
      { label: '听一听', big: '两拍一组，重复两次', visual: METAL_SEATS, sound: METAL_RIFF },
      { big: '强力和弦一响，马上压掉', small: '短促、干净，才显得重。' },
      { big: '双手同步：左手按下的瞬间，右手拨下去', small: '慢速时就要对齐，快了才不会乱。' },
      tryIt('这段 riff 循环 8 遍', '节拍器 80，失真音色，每个和弦都要闷干净。', { visual: METAL_SEATS, sound: METAL_RIFF }),
      quiz('失真下最重要的是？', ['不弹的弦全部闷住', '音量开到最大'], 0, '失真放大一切杂音。'),
    ],
  },

  // ---------- 迷幻与调式摇滚 ----------
  'psych-origins': {
    title: '迷幻摇滚从哪来', requires: ['rock-origins', 'fx-modulation'],
    cards: [
      { big: '60 年代中后期，美国旧金山和英国伦敦', small: '年轻人想让音乐听起来像「飘起来」。' },
      { big: '效果器开到最大', small: '法兹、哇音、相位、长回声，还有倒放的录音。' },
      { big: '印度音乐的影响', small: '西塔琴进了摇滚乐，一个音一直响着不动（持续音）。' },
      { big: '歌越来越长：大段即兴', small: '一首歌能弹十几分钟，不按主歌、副歌走。' },
      { big: '速度有快有慢，认它靠音色和调式', small: '慢的、冲的都有，大约 60 到 150 BPM。速度只是线索之一。' },
      { label: '听一听', big: '持续音加法兹、相位和回声', visual: { tab: PSYCH_TAB }, sound: { ...PSYCH_LINE, fx: PSYCH } },
      { big: '今天的迷幻：新一代乐队还在玩', small: '2000 年代以后，不少独立乐队把迷幻音色和合成器、电子节奏放在一起，有人叫它「新迷幻」。' },
      quiz('迷幻摇滚最好认的是？', ['效果器音色和长段即兴', '固定的速度'], 0, '它的招牌在音色和结构里。'),
    ],
  },
  'drone-jam': {
    title: '持续音上的即兴', requires: ['psych-origins', 'modes'],
    cards: [
      { big: '第 6 弦空弦 E 一直响着', small: '底下不动，上面随便走，这就是持续音。' },
      { big: '上面用 E 小调五声', small: '和 A 小调五声一样的形状，挪到第 12 品或空弦把位。' },
      { label: '听一听', big: '持续音 E 上的一句', small: 'E、G、C♯、B、A：中间那个 C♯ 是多利亚的味道。', sound: DRONE(DORIAN_LINE) },
      { big: '印度味：在一根弦上滑来滑去', small: '只用一根弦，音和音之间用滑音连起来。' },
      tryIt('让第 6 弦空弦响着，在上面即兴 1 分钟', '每弹一句，就停下来听持续音。', { sound: DRONE(DORIAN_LINE) }),
      quiz('持续音的作用是？', ['给即兴一个不动的地基', '代替鼓'], 0, '底下不动，上面的每个音都有了参照。'),
    ],
  },
  'modal-vamp': {
    title: '调式的颜色音', requires: ['drone-jam'],
    pitfalls: [['调式音阶从头到尾跑一遍', '只要把颜色音放在长音上，调式的味道就出来了。']],
    cards: [
      { big: '每个调式，都有一个「颜色音」', small: '它是这个调式和普通大调、小调不一样的那个音。' },
      { big: '多利亚：大六度', small: 'E 多利亚的颜色音是 C♯，第 2 弦 2 品。' },
      { label: '听一听', big: 'E 多利亚：长音停在 C♯', sound: DRONE(DORIAN_LINE) },
      { big: '混合利底亚：小七度', small: 'E 混合利底亚的颜色音是 D，第 2 弦 3 品。' },
      { label: '听一听', big: 'E 混合利底亚：长音停在 D', small: 'E、G♯、D、B、A：大调的 G♯ 加上降下来的 D。', sound: DRONE(MIXO_LINE) },
      tryIt('持续音 E 上，先多利亚再混合利底亚', '各弹 4 小节，长音都放在颜色音上。', { sound: DRONE(MIXO_LINE) }),
      quiz('E 混合利底亚的颜色音是？', ['D', 'C♯'], 0, 'C♯ 是 E 多利亚的颜色音。'),
    ],
  },
  'psych-jam': {
    title: '一段长 jam：升温和回落', requires: ['modal-vamp', 'fx-time'],
    cards: [
      { big: '长 jam 也有结构', visual: { seats: ['铺底', '升温', '高潮', '回落'] } },
      { big: '升温：音更密、更高、效果更多', small: '每 8 小节加一点，别一下就到顶。' },
      { big: '回落：减音、留白，只剩持续音', small: '回落和升温一样重要，听的人要喘口气。' },
      { big: '和鼓手对眼神', small: '什么时候升、什么时候落，乐队要一起感觉。' },
      { label: '听一听', big: '铺底：持续音和几个慢慢晃的音', visual: { tab: PSYCH_TAB }, sound: { ...PSYCH_LINE, fx: PSYCH } },
      tryIt('录 2 分钟持续音，在上面 jam', '按铺底、升温、高潮、回落四段走，每段半分钟。', { sound: DRONE(DORIAN_LINE) }),
      quiz('长 jam 的高潮之后应该？', ['回落，留白', '一直保持最满'], 0, '有起有落，才不会听累。'),
    ],
  },

  // ---------- 弗拉门戈入门 ----------
  'flamenco-origins': {
    title: '弗拉门戈从哪来', requires: ['styles', 'harmonic-minor'],
    cards: [
      { big: '弗拉门戈：西班牙南部安达卢西亚', small: '一般认为是吉卜赛人（Gitano）和当地多种文化交融的结果。' },
      { big: '三样东西：歌、吉他、舞', small: '西班牙语叫 cante、toque、baile。吉他常常是给歌和舞伴奏。' },
      { big: '节奏周期：不少曲式 12 拍一圈', small: '重音不按 4 拍走，要跟着这一圈数。' },
      { big: '吉他：轮扫、敲面板、拍手', small: '弗拉门戈吉他有专门的护板，敲面板不怕刮花。' },
      { label: '听一听', big: 'Am、G、F、E：弗拉门戈的味道', visual: { seats: ['Am', 'G', 'F', 'E'] }, sound: ANDALUSIAN, sync: [0, 0, 1, 1, 2, 2, 3, 3] },
      { big: '今天的弗拉门戈：世界遗产，也在创新', small: '2010 年被联合国教科文组织列入人类非物质文化遗产；新一代乐手把它和爵士、流行混在一起。' },
      quiz('弗拉门戈来自哪里？', ['西班牙南部', '巴西'], 0, '西班牙南部的安达卢西亚。'),
    ],
  },
  rasgueado: {
    title: '轮扫：手指像扇子一样展开', requires: ['flamenco-origins', 'strum-groove'],
    pitfalls: [['手指一起弹出去，成了一下', '一根一根弹：小指先，食指最后，有先后顺序。']],
    cards: [
      { big: '手轻轻握拳，指甲朝着弦', small: '拇指搭在第 6 弦上当支点。' },
      { big: '小指、无名指、中指、食指，一根一根弹开', small: '四下连成一串「嘟噜噜噜」，最后一下最响。' },
      { label: '听一听', big: 'E 和弦上的轮扫', small: '四下快速连续，然后一个长音。', visual: { chord: 'E' }, sound: RASGUEADO },
      { big: '先练只用食指，上下扫', small: '食指弹出去、收回来，各算一下。熟了再加手指。' },
      tryIt('E 和弦，轮扫加一下长音，弹 8 遍', '慢慢来，每根手指都要听得见。', { visual: { chord: 'E' }, sound: RASGUEADO }),
      quiz('轮扫是怎么弹的？', ['手指一根一根依次弹开', '整只手一起扫下去'], 0, '依次弹开，才有「嘟噜噜」的连续感。'),
    ],
  },
  andalusian: {
    title: '安达卢西亚终止：Am、G、F、E', requires: ['rasgueado'],
    cards: [
      { big: '四个和弦一路往下走：Am、G、F、E', small: '低音 A、G、F、E，一步一步落下来。' },
      { big: '停在 E：好像没结束，又像落了地', small: '这就是弗拉门戈那种悲壮的感觉。' },
      { big: '从 E 开始的调式：弗里吉亚', small: 'E、F、G、A、B、C、D。E 到 F 只隔半音，是它的颜色。' },
      { label: '听一听', big: 'Am、G、F、E，每个两拍', visual: { seats: ['Am', 'G', 'F', 'E'] }, sound: ANDALUSIAN, sync: [0, 0, 1, 1, 2, 2, 3, 3] },
      { big: '在 E 上加轮扫', small: '前三个和弦正常扫，到 E 用轮扫收住。' },
      tryIt('Am、G、F、E 循环 4 遍', '每个和弦扫两下，到 E 用轮扫。', { visual: { seats: ['Am', 'G', 'F', 'E'] }, sound: ANDALUSIAN, sync: [0, 0, 1, 1, 2, 2, 3, 3] }),
      quiz('安达卢西亚终止停在哪个和弦？', ['E', 'Am'], 0, '停在 E 上，那种悬着的感觉就是它的味道。'),
    ],
  },
};

export const GENRE_LESSONS = LESSONS;
