// 阶段 T · 写歌与录音（见 CURRICULUM-ROADMAP.md 第 7 节）。示范旋律全是站内自编，用「啦」唱，没有歌词。
const quiz = (q, options, answer, why) => ({ quiz: { q, options, answer, why } });
const tryIt = (big, small, extra = {}) => ({ label: '试一试', big, small, ...extra });
const each = (count, step = 1) => Array.from({ length: count }, (_, i) => i * step);

// 和弦的音（从低到高），和 lessons.js 的指型一致
const C = [48, 52, 55, 60, 64], G = [43, 47, 50, 55, 59, 67], Am = [45, 52, 57, 60, 64], F = [41, 48, 53, 57, 60, 65];
const OPEN_STRINGS = [[40], [45], [50], [55], [59], [64]];

/** 每小节一个和弦（第 1、3 拍扫），上面一条旋律 [音, 拍, 长] */
function song(bars, line, offset = 0) {
  const events = [];
  bars.forEach((chord, bar) => events.push([chord, offset + bar * 4, 1.8], [chord, offset + bar * 4 + 2, 1.8]));
  for (const [note, at, length] of line) events.push([[note], offset + at, length]);
  events.sort((a, b) => a[1] - b[1]);
  return { notes: events.map(e => e[0]), beats: events.map(e => e[1]), lengths: events.map(e => e[2]) };
}
const join = (...parts) => ({ notes: parts.flatMap(p => p.notes), beats: parts.flatMap(p => p.beats), lengths: parts.flatMap(p => p.lengths) });

// 自编：主歌低、副歌高
const VERSE = [[60, 0, .9], [62, 1, .9], [64, 2, 1.8], [62, 4, .9], [59, 5, .9], [62, 6, 1.8], [64, 8, .9], [60, 9, .9], [57, 10, 1.8], [57, 12, .9], [60, 13, .9], [60, 14, 1.8]];
const CHORUS = [[67, 0, .9], [72, 1, 2.8], [71, 4, .9], [67, 5, 2.8], [69, 8, .9], [72, 9, 2.8], [72, 12, .9], [69, 13, .9], [72, 14, 1.8]];
const BARS = [C, G, Am, F];
const HOOK = song(BARS, CHORUS);
const VERSE_THEN_CHORUS = join(song(BARS, VERSE), song(BARS, CHORUS, 17));
// 同一拍上的和弦和旋律算一步，所以按不重复的拍点来分主歌、副歌
const SECTION_SYNC = [...new Set(VERSE_THEN_CHORUS.beats)].sort((a, b) => a - b).map(at => at < 17 ? 0 : 1);
// 节奏不稳 vs 稳：第一小节扫得忽快忽慢，第二小节踩准
const SHAKY = { notes: Array(8).fill(C), beats: [0, .85, 2.2, 2.9, 4, 5, 6, 7], lengths: Array(8).fill(.7) };

const LESSONS = {
  'songwrite-start': {
    title: '写歌第一步：和弦和一句能哼的旋律', requires: ['pop-progressions', 'cadence', 'sing-song'],
    pitfalls: [['想等灵感来了一口气写完', '每天哼几句、录下来。好句子是从很多普通句子里挑出来的。']],
    cards: [
      { big: '两种入口：先和弦，或先旋律', small: '先弹和弦再哼旋律最容易；先哼旋律，再找和弦配上去也行。' },
      { big: '从熟悉的进行开始：C、G、Am、F', small: '和弦用别人用过的没关系，歌靠旋律和词分出不同。' },
      { big: '旋律的长音，落在和弦里有的音上', small: 'C 和弦上落 C、E 或 G，最稳、最好听。' },
      { label: '听一听', big: '在 C、G、Am、F 上哼出来的一句', small: '站内自编，用高音单音代替人声。每小节的长音都是和弦里的音。', sound: HOOK },
      { big: '先写副歌：一句能反复哼的', small: '副歌是歌的钩子。钩子有了，主歌围着它写。' },
      { big: '一想到就录下来', small: '手机录音就行。别相信「等一下再记」。' },
      tryIt('C、G、Am、F 循环，用「啦」哼 4 小节', '哼十遍，每遍都录。挑最顺口的一遍。', { sound: song(BARS, []) }),
      quiz('旋律的长音放在哪最稳？', ['和弦里有的音上', '离和弦最远的音'], 0, '长音和和弦对得上，听着就舒服。'),
    ],
  },
  'song-form': {
    title: '给歌搭结构：主歌、副歌、桥段', requires: ['songwrite-start', 'pop-arrange'],
    cards: [
      { big: '一首流行歌最常见的结构', visual: { seats: ['前奏', '主歌', '副歌', '主歌', '副歌', '桥段', '副歌', '尾奏'] } },
      { big: '主歌低一点，副歌高一点', small: '主歌像说话、讲故事；副歌把音往上提，钩子反复出现。' },
      { label: '听一听', big: '同样的和弦：先主歌，再副歌', small: '和弦都是 C、G、Am、F，旋律一高，就到了副歌。', visual: { seats: ['主歌', '副歌'] }, sound: VERSE_THEN_CHORUS, sync: SECTION_SYNC },
      { big: '让人听出「换段了」', small: '换节奏型、换力度，或者主歌分解、副歌扫弦。' },
      { big: '桥段：换一个新的进行', small: '比如从 Am 或 F 开始，给耳朵一点新鲜感，再回到副歌。' },
      { big: '先把结构写在纸上', small: '每段几小节、什么和弦、什么节奏型，一行一段。' },
      tryIt('给你的副歌配一段主歌', '和弦不变，旋律放低一点，节奏型改成分解。', { visual: { seats: ['主歌', '副歌'] }, sound: VERSE_THEN_CHORUS, sync: SECTION_SYNC }),
      quiz('主歌和副歌最常见的区别是？', ['副歌更高、更满，钩子反复', '主歌更响'], 0, '副歌是高潮，主歌给它铺路。'),
    ],
  },
  'home-recording': {
    title: '在家录音：手机就够', requires: ['songwrite-start', 'performance'],
    pitfalls: [['离得太近，录出来爆音', '先录 10 秒试音。声音发破、发闷，就往后退一点。']],
    cards: [
      { big: '手机就能录，先用起来再说', small: '要的是「能回放听」，不是录音棚的音质。' },
      { big: '木吉他：手机离琴 30 厘米左右', small: '大致对着第 12 品附近。对着音孔太近，低音会轰。' },
      { big: '房间：软东西多，回声少', small: '窗帘、床、书架都能吸声。空荡的大房间回声重。' },
      { big: '电吉他：用声卡或综合效果器接进电脑', small: '直接录电信号，不受房间影响。' },
      { big: '节拍器戴耳机听', small: '别让咔哒声录进去，回放时干扰判断。' },
      tryIt('录之前先调音：六根空弦对一遍', '调完录一首完整的练习曲，中间不停。', { sound: { notes: OPEN_STRINGS, beats: each(6), lengths: Array(6).fill(.9) } }),
      quiz('木吉他录音，手机大概放在哪？', ['离琴 30 厘米左右，对着第 12 品附近', '贴着音孔'], 0, '太贴近音孔，低音会轰、会爆。'),
    ],
  },
  'self-review': {
    title: '录自己，听自己', requires: ['home-recording'],
    cards: [
      { big: '弹的时候听不出的毛病，回放一听就清楚', small: '弹琴时脑子忙着动手，耳朵顾不上。' },
      { big: '每次只听三样', visual: { seats: ['节奏稳不稳', '音干不干净', '有没有轻重'] } },
      { label: '听一听', big: '先不稳，再稳', small: '第一小节扫得忽快忽慢，第二小节每拍踩准。', visual: { seats: ['不稳', '稳'] }, sound: SHAKY, sync: [0, 0, 0, 0, 1, 1, 1, 1] },
      { big: '对着节拍器听：哪一拍抢了、哪一拍拖了', small: '在纸上标出来，下次专门练那几小节。' },
      { big: '每周录一次同一首', small: '一个月后把四次录音放一起听，进步一下就听出来了。' },
      { big: '也记下进步，不只记错', small: '写一句「这周哪里变好了」，练琴才有劲。' },
      tryIt('录 1 分钟，写下 3 个要改的地方', '节奏、干净、轻重，各写一个。下周再录一次对比。', { visual: { seats: ['不稳', '稳'] }, sound: SHAKY, sync: [0, 0, 0, 0, 1, 1, 1, 1] }),
      quiz('回听录音，最先听什么？', ['节奏稳不稳', '音色好不好听'], 0, '节奏是地基，地基稳了再管别的。'),
    ],
  },
};

export const CREATE_LESSONS = LESSONS;
