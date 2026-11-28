// 阶段 O · 耳朵与即兴（见 CURRICULUM-ROADMAP.md 第 7 节）。
// 听力题的页面只放一个「？」，不放指板动画，免得画面把答案露出来。
// 听力题的做法：前面几页「题 1、题 2……」只放声音，最后的选择题问「题 1 是什么」。选择题必须排在最后（测试会查）。
// 记音程用的参考旋律都是公有领域的老歌：《两只老虎》《小星星》《勃拉姆斯摇篮曲》《婚礼进行曲》（瓦格纳）。
const quiz = (q, options, answer, why, extra = {}) => ({ quiz: { q, options, answer, why }, ...extra });
const tryIt = (big, small, extra = {}) => ({ label: '试一试', big, small, ...extra });
const each = (count, step = 1) => Array.from({ length: count }, (_, i) => i * step);
const OPEN = { 1: 64, 2: 59, 3: 55, 4: 50, 5: 45, 6: 40 };
const tabLine = (marks, step = 1, length = .9) => ({ notes: marks.map(([string, fret]) => [OPEN[string + 1] + fret]), beats: each(marks.length, step), lengths: Array(marks.length).fill(length) });
const melody = (midis, beats, length = .9) => ({ notes: midis.map(midi => [midi]), beats, lengths: Array(midis.length).fill(length) });
const run = (list, step = 1.5) => ({ notes: list, beats: each(list.length, step), lengths: Array(list.length).fill(step * .9) });
const EIGHTHS = ['1', '&', '2', '&', '3', '&', '4', '&'];

// 和弦的音（从低到高），和 lessons.js 的指型一致
const C = [48, 52, 55, 60, 64], G = [43, 47, 50, 55, 59, 67], Am = [45, 52, 57, 60, 64], F = [41, 48, 53, 57, 60, 65];
const Em = [40, 47, 52, 55, 59, 64], D = [50, 57, 62, 66], Dm = [50, 57, 62, 65];
const G7 = [43, 47, 50, 55, 59, 65], E7 = [40, 47, 50, 56, 59, 64];

/** 伴奏（每小节一个和弦，第 1、3 拍扫）加一条旋律：[音, 拍, 长] */
function over(bars, line) {
  const events = [];
  bars.forEach((chord, bar) => { events.push([chord, bar * 4, 1.8], [chord, bar * 4 + 2, 1.8]); });
  for (const [note, at, length] of line) events.push([[note], at, length]);
  events.sort((a, b) => a[1] - b[1]);
  return { notes: events.map(e => e[0]), beats: events.map(e => e[1]), lengths: events.map(e => e[2]) };
}

const LESSONS = {
  'ear-interval': {
    title: '听出音程：用老歌当钥匙', requires: ['interval'],
    pitfalls: [['只靠算，不靠听', '先唱钥匙歌的开头，再拿来对比。听多了，不用唱也能认出来。']],
    cards: [
      { big: '每个音程，配一首熟悉的歌开头', small: '听到两个音，就在心里唱钥匙歌，对上了就是它。' },
      { label: '听一听', big: '大二度：《两只老虎》第 1、2 个音', small: 'do → re。', sound: melody([60, 62], [0, 1]) },
      { label: '听一听', big: '大三度：《两只老虎》第 1、3 个音', small: 'do → mi。', sound: melody([60, 64], [0, 1]) },
      { label: '听一听', big: '小三度：勃拉姆斯《摇篮曲》开头', small: 'mi、mi → sol。', sound: melody([64, 64, 67], [0, .75, 1.5], .7) },
      { label: '听一听', big: '纯四度：《婚礼进行曲》开头', small: 'sol → do，庄重地往上一跳。', sound: melody([55, 60, 60, 60], [0, 1, 1.75, 2], .7) },
      { label: '听一听', big: '纯五度：《小星星》第 2、3 个音', small: 'do、do → sol、sol。', sound: melody([60, 60, 67, 67], [0, 1, 2, 3]) },
      { label: '听一听', big: '八度：同一个音，高了一圈', small: '像男生和女生唱同一个音。', sound: melody([48, 60], [0, 1.5], 1.3) },
      { label: '题 1', big: '题 1：听这两个音', visual: { seats: ['？'] }, sound: melody([57, 64], [0, 1.5], 1.3) },
      { label: '题 2', big: '题 2：听这两个音', visual: { seats: ['？'] }, sound: melody([52, 55], [0, 1.5], 1.3) },
      tryIt('让「听音认音」放音程，猜对 10 个', '每个先在心里唱钥匙歌，再回答。', { sound: melody([60, 64, 60, 67], [0, 1, 2, 3]) }),
      quiz('题 1 是什么音程？', ['纯五度', '大三度'], 0, 'A 到 E，像《小星星》第 2、3 个音那样一跳。', { sound: melody([57, 64], [0, 1.5], 1.3) }),
      quiz('题 2 是什么音程？', ['小三度', '纯四度'], 0, 'E 到 G，像《摇篮曲》开头。', { sound: melody([52, 55], [0, 1.5], 1.3) }),
    ],
  },
  'ear-chord': {
    title: '听出大、小、属七和弦', requires: ['ear-interval', 'sevenths'],
    cards: [
      { big: '先听情绪，再听细节', small: '大和弦亮、稳；小和弦暗、柔；属七像话没说完，想往前走。' },
      { label: '听一听', big: '大：C', sound: run([C]) },
      { label: '听一听', big: '小：Am', sound: run([Am]) },
      { label: '听一听', big: '属七：G7', small: '听完了总想听下一个和弦。', sound: run([G7]) },
      { big: '分不清大小，就哼中间那个音', small: '跟着和弦哼「根音、三音」：三音往下塌一点的是小和弦。' },
      { label: '题 1', big: '题 1：这是哪种和弦？', visual: { seats: ['？'] }, sound: run([Em]) },
      { label: '题 2', big: '题 2：这是哪种和弦？', visual: { seats: ['？'] }, sound: run([E7]) },
      { label: '题 3', big: '题 3：这是哪种和弦？', visual: { seats: ['？'] }, sound: run([D]) },
      tryIt('跟着示范说出：大、小、属七、小', 'C、Am、G7、Em 各响一下，说出种类。', { visual: { seats: ['大', '小', '属七', '小'] }, sound: run([C, Am, G7, Em]) }),
      quiz('题 1 是？', ['小和弦', '大和弦'], 0, 'Em，暗、柔。', { sound: run([Em]) }),
      quiz('题 2 是？', ['属七和弦', '小和弦'], 0, 'E7，听完想往 A 走。', { sound: run([E7]) }),
      quiz('题 3 是？', ['大和弦', '属七和弦'], 0, 'D，亮、稳，听完就停住了。', { sound: run([D]) }),
    ],
  },
  'ear-rhythm': {
    title: '听节奏，写下来', requires: ['ear-interval', 'sixteenth'],
    pitfalls: [['一边听一边数不过来', '只听一小节，听三遍再写。先写拍头，再补拍子中间的。']],
    cards: [
      { big: '先跟着踩拍子，再听每拍切成几份', small: '一拍一下、一拍两下、一拍四下，先分清这三种。' },
      { label: '听一听', big: '哒、哒、哒哒、哒', small: '第 3 拍切成了两半。', visual: { seats: EIGHTHS }, sound: melody([57, 57, 57, 57, 57], [0, 1, 2, 2.5, 3], .4), sync: [0, 2, 4, 5, 6] },
      { big: '用「哒」念出来，再写下来', small: '出声的写「哒」，不出声的写「·」，一格半拍。' },
      { label: '听一听', big: '哒哒、哒、·哒、哒', small: '第 3 拍的拍头空着，从后半拍才进来。', visual: { seats: EIGHTHS }, sound: melody([57, 57, 57, 57, 57], [0, .5, 1, 2.5, 3], .4), sync: [0, 1, 2, 5, 6] },
      { label: '题 1', big: '题 1：一小节，听三遍再答', visual: { seats: ['？'] }, sound: melody([57, 57, 57, 57, 57, 57], [0, 1, 1.5, 2, 3, 3.5], .4) },
      { label: '题 2', big: '题 2：一小节，听三遍再答', visual: { seats: ['？'] }, sound: melody([57, 57, 57, 57], [0, 1.5, 2, 3], .4) },
      tryIt('跟着示范拍手，再写成哒和点', '哒、哒哒、哒、哒哒：拍一遍，写一遍。', { visual: { seats: EIGHTHS }, sound: melody([57, 57, 57, 57, 57, 57], [0, 1, 1.5, 2, 3, 3.5], .4), sync: [0, 2, 3, 4, 6, 7] }),
      quiz('题 1 怎么写？', ['哒 · 哒哒 哒 · 哒哒', '哒哒 哒 · 哒 哒 ·'], 0, '第 2、4 拍各切成两半。', { sound: melody([57, 57, 57, 57, 57, 57], [0, 1, 1.5, 2, 3, 3.5], .4) }),
      quiz('题 2 怎么写？', ['哒 · · 哒 哒 · 哒 ·', '哒 · 哒 · 哒 · 哒 ·'], 0, '第 2 拍的拍头空着，后半拍才进来。', { sound: melody([57, 57, 57, 57], [0, 1.5, 2, 3], .4) }),
    ],
  },
  'ear-playback': {
    title: '听一句，弹一句', requires: ['ear-interval', 'fretboard'],
    pitfalls: [['在琴上乱试，越试越乱', '先唱出来。唱得准，再上琴，一个音一个音找。']],
    cards: [
      { big: '听到一句，先唱出来', small: '唱得出来，才找得到。考级里叫「Playback」：听一遍，弹回来。' },
      { big: '第一步：找到第一个音', small: '在第 1 弦上一品一品滑，跟你唱的对上就停。' },
      { big: '第二步：听往上还是往下，跳多远', small: '一步一步走的，是隔壁的音；一下跳很远的，想想是几度。' },
      { label: '听一听', big: '示范：第 1 弦上的一句', small: '空弦、3 品、5 品、3 品。', visual: { tab: [[0, 0], [0, 3], [0, 5], [0, 3]] }, sound: tabLine([[0, 0], [0, 3], [0, 5], [0, 3]]) },
      { label: '题 1', big: '题 1：还是在第 1 弦，听这一句', visual: { seats: ['？'] }, sound: tabLine([[0, 0], [0, 2], [0, 3], [0, 5]]) },
      { big: '弹不出来就分段', small: '先只弹前两个音，对了再加一个。' },
      tryIt('跟着示范弹回这一句', '先别看谱，唱一遍，再在第 1 弦上找。', { visual: { tab: [[0, 0], [0, 3], [0, 5], [0, 3]] }, sound: tabLine([[0, 0], [0, 3], [0, 5], [0, 3]]) }),
      quiz('题 1 是第 1 弦的哪几品？', ['0、2、3、5', '0、3、5、7'], 0, 'E、F♯、G、A：先走一步、再走半步、再走一步。', { sound: tabLine([[0, 0], [0, 2], [0, 3], [0, 5]]) }),
    ],
  },
  'chord-tones': {
    title: '即兴：瞄准和弦音', requires: ['blues-improv', 'arpeggio-shapes'],
    pitfalls: [['和弦换了，还在弹上一个和弦的音', '每小节第一拍前，先想好这个和弦的 3 个音。']],
    cards: [
      { big: '五声音阶哪里都不会错，但不一定「对味」', small: '落在和弦音上，旋律才跟伴奏粘在一起。' },
      { big: '和弦换了，目标音也换', visual: { seats: ['Am', 'F', 'C', 'G'], labels: ['A C E', 'F A C', 'C E G', 'G B D'] } },
      { big: '规则：长音和拍头，放和弦音', small: '中间走过去的音，可以不在和弦里。' },
      { label: '听一听', big: 'Am 上落在 E，F 上落在 A', small: '每小节最后的长音，都是那个和弦里的音。', sound: over([Am, F], [[72, 0, .9], [69, 1, .9], [67, 2, .9], [64, 3, .9], [64, 4, .9], [67, 5, .9], [69, 6, 1.9]]) },
      { label: '听一听', big: '反过来：F 上长长地停在 G', small: 'G 不在 F 和弦里，长音一停，就有点别扭。', sound: over([Am, F], [[72, 0, .9], [69, 1, .9], [67, 2, .9], [64, 3, .9], [64, 4, .9], [69, 5, .9], [67, 6, 1.9]]) },
      { big: '琶音形状就是地图', small: '指板系统一章学的琶音，标出了每个和弦的音在把位里的位置。' },
      tryIt('Am、F 各一小节，长音落在和弦音', '自己录一遍伴奏再弹。每小节最后一个音停在和弦音上。', { sound: over([Am, F, Am, F], []) }),
      quiz('F 和弦上，哪个音停得最稳？', ['A', 'G'], 0, 'F 和弦是 F、A、C，A 在里面。'),
    ],
  },
  'major-improv': {
    title: '在流行进行上即兴', requires: ['chord-tones', 'major-positions', 'penta-major'],
    cards: [
      { big: 'C、G、Am、F 上，用 C 大调五声', small: '和 A 小调五声是同一组音，只是把 C 当成家。' },
      { big: '家在 C：乐句结束落在 C', small: '同样的音，落在 A 就偏伤感，落在 C 就明亮。' },
      { label: '听一听', big: '四个和弦，每个落一个它的音', small: 'C 上落 E，G 上落 D，Am 上落 C，F 上落 A。', sound: over([C, G, Am, F], [[67, 0, .9], [64, 1, 2.9], [67, 4, .9], [62, 5, 2.9], [64, 8, .9], [60, 9, 2.9], [62, 12, .9], [69, 13, 2.9]]) },
      { big: '抒情歌：少弹、长音、留白', small: '一小节两三个音就够，让每个音唱完。' },
      { big: '摇滚：可以密一点，加推弦', small: '同一组音，速度和装饰决定风格。' },
      tryIt('C、G、Am、F 循环，每个和弦只弹两个音', '自己录伴奏。第二个音停在和弦音上，弹 4 圈。', { sound: over([C, G, Am, F], []) }),
      quiz('C、G、Am、F 上，乐句最后落在哪最像结束？', ['C', 'B'], 0, 'C 是这个调的家。'),
    ],
  },
  'chart-improv': {
    title: '看和弦谱即兴', requires: ['major-improv', 'cadence'],
    pitfalls: [['一拿到谱就开弹', '先花一遍伴奏的时间只听、只弹根音，摸清循环再即兴。']],
    cards: [
      { big: '拿到没见过的和弦谱，跟伴奏即兴', small: '考级里常考：风格可能是布鲁斯、抒情、摇滚。' },
      { big: '第一步：看调', small: '看调号和最后一个和弦。落在 Am 是 A 小调，落在 C 是 C 大调。' },
      { big: '第二步：找循环', small: '几小节一圈？大多是 4 小节、8 小节或 12 小节布鲁斯。' },
      { big: '第三步：选音阶', small: '小调和布鲁斯用小调五声；大调用大调五声。' },
      { big: '第四步：第一遍只弹根音', small: '跟着伴奏走一圈，确定自己没迷路。' },
      { label: '听一听', big: '一张谱：Am、Dm、Am、E7', small: '落在 Am，是 A 小调；E7 是带回 Am 的 5 级。', visual: { seats: ['Am', 'Dm', 'Am', 'E7'] }, sound: run([Am, Dm, Am, E7], 2) },
      { big: '风格决定弹法', small: '布鲁斯推弦、摇摆；抒情长音、留白；摇滚密一点、加强力和弦。' },
      tryIt('录 Am、Dm、Am、E7 伴奏，即兴 3 圈', '第一圈只弹根音，第二圈落和弦音，第三圈自由。', { sound: run([Am, Dm, Am, E7], 2) }),
      quiz('拿到新谱，第一遍应该？', ['只弹根音，摸清循环', '马上弹最快的乐句'], 0, '先不迷路，再求好听。'),
    ],
  },
};

export const EAR_LESSONS = LESSONS;
