// 第二轮补课（见 CURRICULUM-ROADMAP.md 第 7 节）：对照成熟体系查出来的缺口。
// 写法同 study-advanced.js：一页一句话，大字不超过 30 个字。示范里的「人声」用高音单音代替，页面上写明。
const quiz = (q, options, answer, why) => ({ quiz: { q, options, answer, why } });
const tryIt = (big, small, extra = {}) => ({ label: '试一试', big, small, ...extra });
const each = (count, step = 1) => Array.from({ length: count }, (_, i) => i * step);

// 和弦的音（从低到高），和 lessons.js 的指型一致
const C = [48, 52, 55, 60, 64], G = [43, 47, 50, 55, 59, 67], Am = [45, 52, 57, 60, 64], F = [41, 48, 53, 57, 60, 65];
const D = [50, 57, 62, 66];
const OPEN_STRINGS = [[40], [45], [50], [55], [59], [64]];

/** 扫弦加旋律：bars 是每小节一个和弦，每拍扫一下；melody 是 [音, 第几拍, 长度]。from 是从第几小节开始 */
function sing(bars, melody, { strum = [0, 1, 2, 3], shift = 0 } = {}) {
  const events = [];
  bars.forEach((chord, bar) => { for (const at of strum) events.push([chord, bar * 4 + at, .9]); });
  for (const [note, at, length] of melody) events.push([[note], at + shift, length]);
  events.sort((a, b) => a[1] - b[1]);
  return { notes: events.map(e => e[0]), beats: events.map(e => e[1]), lengths: events.map(e => e[2]) };
}
const up = (melody, semis) => melody.map(([note, at, length]) => [note + semis, at, length]);
const slice = (melody, from, to) => melody.filter(([, at]) => at >= from && at < to).map(([note, at, length]) => [note, at - from, length]);

// 自编练习曲《晚风》：8 小节，C G Am F | C G C C，用「啦」唱
const WIND = [
  [64, 0, 1], [67, 1, 1], [64, 2, .5], [62, 2.5, .5], [60, 3, 1],
  [62, 4, 1.5], [59, 5.5, .5], [62, 6, 1], [67, 7, 1],
  [69, 8, 1], [67, 9, .5], [64, 9.5, .5], [64, 10, 2],
  [65, 12, 1], [64, 13, 1], [62, 14, 2],
  [64, 16, 1], [67, 17, 1], [72, 18, 1.5], [71, 19.5, .5],
  [69, 20, 1], [67, 21, 1], [62, 22, 2],
  [64, 24, 1], [62, 25, .5], [60, 25.5, .5], [60, 26, 2],
  [60, 28, 4],
];
const WIND_BARS = [C, G, Am, F, C, G, C, C];
const FIRST_HALF = sing(WIND_BARS.slice(0, 4), slice(WIND, 0, 16));
const SECOND_HALF = sing(WIND_BARS.slice(4), slice(WIND, 16, 32));
// 同一句在 G 调：整体低 5 个半音，和弦换成 G D Em C 的位置 —— 这里只用前两小节 G、D
const PHRASE_C = sing([C, G], slice(WIND, 0, 8));
const PHRASE_G = sing([G, D], up(slice(WIND, 0, 8), -5));
// 弱起：先唱半拍，第一下扫弦和第二个音一起落
const PICKUP = (() => {
  const melody = [[67, 0, .5], [64, .5, 1], [67, 1.5, 1], [64, 2.5, .5], [62, 3, .5], [60, 3.5, 1.5]];
  return sing([C], melody, { strum: [.5, 1.5, 2.5, 3.5] });
})();
// 唱长音时：第一遍右手停下等，第二遍一直扫
const STEADY = (() => {
  const melody = [[64, 0, 1], [62, 1, 3], [64, 4, 1], [62, 5, 3]];
  const wrong = [[C, 0, .9], [C, 1, 2.9]];
  const right = [4, 5, 6, 7].map(at => [C, at, .9]);
  const events = [...wrong, ...right, ...melody.map(([note, at, length]) => [[note], at, length])].sort((a, b) => a[1] - b[1]);
  return { notes: events.map(e => e[0]), beats: events.map(e => e[1]), lengths: events.map(e => e[2]) };
})();

const LESSONS = {
  // ---------- 阶段 K · 弹唱 ----------
  'sing-why': {
    title: '弹唱为什么难', requires: ['chord-switch', 'strum-groove'],
    pitfalls: [['一唱歌，右手就停', '先不唱，边扫边大声数拍子，数到手不再等嘴。']],
    cards: [
      { big: '弹唱：一个人当乐队，又当歌手', small: '右手管节奏，左手管和弦，嘴管旋律。三件事同时发生。' },
      { big: '难在哪：唱和弹的节奏不一样', small: '右手一直匀速扫，唱的字忽长忽短，还常常落在反拍上。' },
      { label: '听一听', big: '扫弦一拍一下，旋律自己走', small: '低的是 C、G 的扫弦，高的单音代替人声。', sound: PHRASE_C },
      { big: '第一条规矩：右手比嘴重要', small: '唱错一个字没人在意；节奏一停，整首歌就塌了。' },
      { big: '第二条：先让换和弦变成自动的', small: '和弦换到不用看、不用想，脑子才腾得出来唱。' },
      tryIt('边扫 C、G，边大声数拍子', '每拍下扫一下，数「1、2、3、4」，四拍换一次和弦，连续 8 小节。', { sound: sing([C, G, C, G], []) }),
      quiz('弹唱时最不能停的是？', ['右手的节奏', '嘴里的歌'], 0, '歌词错了能接上，节奏断了全乱。'),
    ],
  },
  'sing-speak': {
    title: '一层一层叠：先弹，再哼，最后唱词', requires: ['sing-why', 'pickup'],
    pitfalls: [['一上来就边弹边唱歌词', '退回上一层。哪一层乱了，就在哪一层多练几遍。']],
    cards: [
      { big: '一层一层加，别一口气全上', visual: { seats: ['只扫弦', '扫 + 念节奏', '扫 + 哼旋律', '扫 + 唱词'], labels: ['第 1 层', '第 2 层', '第 3 层', '第 4 层'] } },
      { big: '第 1 层：只扫弦，扫到不用想', small: '一边扫一边能跟人聊天，才算过这一层。' },
      { big: '第 2 层：边扫边用「哒」念节奏', small: '不管音高，只把每个字什么时候出来念对。' },
      { big: '第 3 层：边扫边用「啦」哼旋律', small: '音高加进来了，但还不用想歌词。' },
      { big: '第 4 层：最后才换上歌词', small: '前三层稳了，歌词就是最后一块小拼图。' },
      { big: '找对齐点：哪个字和扫弦同时落', small: '先把这几个点对准，其他的字自然挂在中间。' },
      { label: '听一听', big: '弱起：歌比扫弦早半拍进来', small: '先唱半拍，第一下扫弦和第二个音一起落。', sound: PICKUP },
      tryIt('用「啦」哼这一句，同时扫 C，4 遍', '扫弦落在每拍的后半拍，嘴先进来。', { sound: PICKUP }),
      quiz('弹唱应该从哪一层练起？', ['只扫弦', '直接边弹边唱歌词'], 0, '一层稳了再加下一层，乱了就退一层。'),
    ],
  },
  'sing-key': {
    title: '选调：让歌适合你的嗓子', requires: ['sing-speak', 'capo', 'voice-leading'],
    pitfalls: [['硬唱原调，唱完嗓子哑', '先找到自己舒服的最高音，再按它选调。']],
    cards: [
      { big: '原调太高或太低，唱着就累', small: '不是你唱得不好，可能只是调不适合你。' },
      { label: '听一听', big: '找你的音域：跟着音阶唱「啊」', small: '从低往高，唱到喉咙发紧就停，记住那个音。', sound: { notes: [[48], [50], [52], [53], [55], [57], [59], [60], [62], [64], [65], [67]], beats: each(12), lengths: Array(12).fill(.9) } },
      { big: '看歌里最高的那个音', small: '最高音你能舒服唱到，这个调就合适。' },
      { big: '太高就降调，太低就升调', small: '男生唱女生的歌，常常要降好几个半音；反过来也一样。' },
      { big: '变调夹：夹一品，整首歌高半音', small: '指型不变，和弦全都跟着升。' },
      { big: '要降调：换一组更低的指型', small: '比如 C 调太高，改用 G、C、D 这组指型，整首低了五个半音。' },
      { label: '听一听', big: '同一句：先 C 调，再 G 调', small: '第二遍低了五个半音，嗓子低的人唱着轻松。', sound: { notes: [...PHRASE_C.notes, ...PHRASE_G.notes], beats: [...PHRASE_C.beats, ...PHRASE_G.beats.map(beat => beat + 9)], lengths: [...PHRASE_C.lengths, ...PHRASE_G.lengths] } },
      tryIt('用 G、D 弹这一句，嘴跟着哼', '先找到自己舒服的调，再夹变调夹一品一品往上试。', { sound: PHRASE_G }),
      quiz('夹 2 品，用 C 的指型弹，实际是什么调？', ['D 调', 'C 调'], 0, 'C 往上两个半音是 D。'),
    ],
  },
  'sing-steady': {
    title: '唱的时候，右手不许停', requires: ['sing-speak', 'syncopation'],
    pitfalls: [['唱到长音，右手停下来等', '盯住右手：长音那几拍，嘴里数出拍子。']],
    cards: [
      { big: '最常见的毛病：手跟着嘴走', small: '字一拖长，右手就停下来等。' },
      { big: '右手像钟摆，一直摆', small: '不想出声的地方就空挥，摆动不停。' },
      { label: '听一听', big: '先错一遍，再对一遍', small: '第一遍唱长音时扫弦停了；第二遍每拍照扫，歌就稳了。', sound: STEADY },
      { big: '长音最危险', small: '唱到拖长的字，眼睛和心思都放到右手上。' },
      { big: '嘴在反拍进，手照样在拍上', small: '唱的字可以早、可以晚，右手的拍子不动。' },
      { big: '唱不稳就简化节奏型', small: '先每拍下扫一下，稳了再换回「下 下上 上下上」。' },
      tryIt('节拍器 70，只下扫，哼整句 4 遍', '唱长音那几拍，右手照扫不停。', { sound: STEADY }),
      quiz('唱到一个拖长的字，右手应该？', ['照样按拍子扫', '停下来等嘴'], 0, '右手是整首歌的鼓手，不能停。'),
    ],
  },
  'sing-parts': {
    title: '前奏、间奏和尾奏', requires: ['sing-steady', 'performance'],
    cards: [
      { big: '一首弹唱，不只有唱的部分', visual: { seats: ['前奏', '主歌', '副歌', '间奏', '副歌', '尾奏'] } },
      { big: '最简单的前奏：主歌和弦弹一遍', small: '4 小节，节奏型和主歌一样。' },
      { big: '前奏也帮你起调', small: '前奏最后一个和弦响着，你就能找到第一个音。' },
      { big: '间奏：给嗓子喘口气', small: '把副歌的和弦弹一遍，或者把旋律弹一遍。' },
      { big: '尾奏：慢下来，停在主和弦', small: '最后一下扫完让它响，手别马上压住。' },
      { label: '听一听', big: '尾奏：越扫越慢，最后长长地响', small: 'C 和弦，一下比一下晚。', sound: { notes: Array(5).fill(C), beats: [0, 1, 2.2, 3.6, 5.4], lengths: [.9, 1.1, 1.3, 1.7, 4] } },
      tryIt('前奏 4 小节，再加一个尾奏', 'C、G、Am、F 各一小节当前奏，最后落在 C 上慢慢停。', { sound: { ...sing([C, G, Am, F], []), notes: [...sing([C, G, Am, F], []).notes, C], beats: [...each(16), 16], lengths: [...Array(16).fill(.9), 3] } }),
      quiz('尾奏最后一下扫完，应该？', ['让它响完再停', '马上压住'], 0, '让声音自然散掉，听的人知道歌结束了。'),
    ],
  },
  'sing-song': {
    title: '一首完整的弹唱：《晚风》', requires: ['sing-key', 'sing-parts', 'f-chord'],
    pitfalls: [['唱到 F 和弦那一小节就乱', '单独练 Am 换 F，换顺了再连起来。']],
    cards: [
      { big: '《晚风》：站内自编，用「啦」唱', small: '没有歌词。8 小节，和弦只有 C、G、Am、F。' },
      { big: '和弦谱：一小节一个和弦', visual: { seats: ['C', 'G', 'Am', 'F', 'C', 'G', 'C', 'C'] } },
      { label: '听一听', big: '前 4 小节：扫弦加旋律', small: '每拍下扫一下；高的单音代替人声。', sound: FIRST_HALF },
      { label: '听一听', big: '后 4 小节：慢慢落回 C', small: '最后一个音拖满一小节，右手照扫。', sound: SECOND_HALF },
      { big: '结构：前奏 4 小节，主歌 8 小节，尾奏', visual: { seats: ['前奏', '主歌', '尾奏'], labels: ['C G Am F', '8 小节', '停在 C'] } },
      { big: '稳了再换节奏型', small: '先每拍一下；能完整唱下来以后，换成「下 下上 上下上」。' },
      tryIt('前奏、主歌、尾奏连起来，中间不停', '录下来回听：右手有没有停？换和弦有没有断？', { sound: FIRST_HALF }),
      quiz('录音回听，最该先听什么？', ['右手节奏有没有断', '唱得像不像原唱'], 0, '节奏稳了，歌才立得住。'),
    ],
  },

  // ---------- 阶段 L · 换弦和保养 ----------
  'string-change': {
    title: '换弦', requires: ['tuning', 'strings'],
    pitfalls: [['新弦一直跑音', '正常。新弦会慢慢拉长，头两天多调几次，轻轻把每根弦往上拉一拉。']],
    cards: [
      { big: '弦旧了：发闷、难调准、生锈', small: '常弹的话一两个月换一次。弦摸着发涩、发黑，就该换了。' },
      { big: '一根一根换，别一次全拆', small: '琴颈一直有弦拉着，换起来也不会搞错位置。' },
      { big: '木吉他：先拔弦钉，弦尾卡进琴里', small: '弦尾的小圆球要卡在弦钉侧面，再把弦钉按回去。' },
      { big: '弦头留一段，在弦轴上绕 2–3 圈', small: '粗弦绕少一点，细弦绕多一点。多出来的剪掉。' },
      { big: '绕的方向：都往琴头里面绕', small: '这样拧紧时，音是往上走的，不会搞反。' },
      { big: '电吉他：弦从琴背穿过来', small: '有的琴从琴桥后面穿。弦轴上同样绕 2–3 圈。' },
      tryIt('换完以后，六根空弦各调一遍', '从第 6 弦到第 1 弦，每根对准，再从头检查一次。', { sound: { notes: OPEN_STRINGS, beats: each(6), lengths: Array(6).fill(.9) } }),
      quiz('换弦为什么要一根一根换？', ['琴颈一直受力，也不会弄错位置', '换得更快'], 0, '全拆了琴颈突然松掉，还容易装错。'),
    ],
  },
  'guitar-care': {
    title: '日常保养和存放', requires: ['string-change'],
    pitfalls: [['琴放在暖气、空调口或车里', '木头怕忽冷忽热、怕太干太湿。放在屋里稳定的地方。']],
    cards: [
      { big: '弹完擦一擦弦和指板', small: '手上的汗会让弦生锈、变闷。用干布顺着弦擦。' },
      { label: '听一听', big: '新弦亮，旧弦闷', small: '第一下是新弦，第二下模拟用久了的旧弦。', sound: { notes: [C, C], beats: [0, 3], lengths: [2.5, 2.5], fx: [{ tone: 2 }], fxOf: [-1, 0] } },
      { big: '木头怕干，也怕潮', small: '屋里太干，琴会开裂、品丝扎手；太潮，琴会变形、发闷。' },
      { big: '不弹就放进琴包或挂在墙上', small: '别斜靠在墙边，一碰就倒，琴头最容易断。' },
      { big: '远离暖气、空调口和阳光直晒', small: '夏天也别把琴留在车里。' },
      { big: '长途运输：把弦稍微调松一点', small: '到了再调回来。坐飞机尽量随身带。' },
      tryIt('弹完琴，擦弦再收好，坚持一周', '每天最后一件事：擦弦、放回琴包或挂好。', { sound: { notes: OPEN_STRINGS, beats: each(6, .5), lengths: Array(6).fill(1.5) } }),
      quiz('琴最怕放在哪？', ['暖气旁边', '琴包里'], 0, '忽冷忽热、太干，木头会开裂变形。'),
    ],
  },
  'setup-basics': {
    title: '弦距和琴颈：手感不对先看这里', requires: ['guitar-care', 'harmonics', 'buzz'],
    pitfalls: [['自己大力拧琴颈里的钢筋', '每次最多拧四分之一圈，等一天再看。没把握就交给琴行。']],
    cards: [
      { big: '弦太高，按着累；太低，会打品', small: '弦距就是弦和品丝之间的距离。' },
      { big: '看第 12 品：弦离品丝多高', small: '木吉他大约 2–3 毫米，电吉他更低一些。用尺子量。' },
      { big: '琴颈会随季节弯一点点', small: '天干天湿，琴颈会往前或往后弯。琴颈里有一根钢筋可以调。' },
      { big: '检查琴颈：按住第 1 品和最后一品', small: '看中间第 7、8 品，弦和品丝之间应该有一张名片那么薄的缝。' },
      { label: '听一听', big: '第 12 品：泛音和按音应该一样高', small: '第一下是第 1 弦第 12 品泛音，第二下是按住第 12 品。不一样高，就要调琴桥。', visual: { tab: [[0, 12], [0, 12]] }, sound: { notes: [[76], [76]], beats: [0, 2], lengths: [1.8, 1.8] } },
      { big: '调钢筋、调琴桥，交给琴行最稳', small: '一年做一次检查，比自己乱拧安全。' },
      tryIt('用第 1 弦检查 12 品音准', '先弹 12 品泛音，再按 12 品弹，听两个音是不是一样高。', { visual: { tab: [[0, 12], [0, 12]] }, sound: { notes: [[76], [76]], beats: [0, 2], lengths: [1.8, 1.8] } }),
      quiz('弦距太高，最直接的感觉是？', ['按弦很累', '声音变大'], 0, '弦离指板远，手要用更大的劲才按得下去。'),
    ],
  },
};

export const ROUND2_LESSONS = LESSONS;
