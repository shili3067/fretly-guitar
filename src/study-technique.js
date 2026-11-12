// 阶段 Q · 技巧进阶（见 CURRICULUM-ROADMAP.md 第 7 节）。
// 指弹三节（靠弦、轮指、打板）放中级；拨片和电吉他七节放大师，排在摇滚主音后面。
// 拨片泛音、摇把、滑棒的示范是用吉他采样模拟的，页面上写明。
const quiz = (q, options, answer, why) => ({ quiz: { q, options, answer, why } });
const tryIt = (big, small, extra = {}) => ({ label: '试一试', big, small, ...extra });
const each = (count, step = 1) => Array.from({ length: count }, (_, i) => i * step);
const OPEN = { 1: 64, 2: 59, 3: 55, 4: 50, 5: 45, 6: 40 };
/** 六线谱单音：[弦下标（0 = 第 1 弦）, 品] */
const tabLine = (marks, step = .5, length = .45) => ({ notes: marks.map(([string, fret]) => [OPEN[string + 1] + fret]), beats: each(marks.length, step), lengths: Array(marks.length).fill(length) });
const repeat = (list, times) => Array.from({ length: times }, () => list).flat();
const DIST = { drive: 'distortion' };
const Em = [40, 47, 52, 55, 59, 64];

const ALTERNATE = repeat([[0, 0], [1, 3], [1, 1], [1, 3]], 2);
const TREMOLO = { notes: [[45], [64], [64], [64], [52], [64], [64], [64]], beats: each(8, .25), lengths: [1, .22, .22, .22, 1, .22, .22, .22] };
const SLAP = { notes: [[40], [40]], beats: [0, 2], hits: [1, 3], lengths: [.9, .9] };
const ECONOMY = [[5, 8], [5, 10], [5, 12], [4, 8], [4, 10], [4, 12]];
const TAP = [[0, 12], [0, 5], [0, 8]];
const SWEEP = [[2, 5], [1, 5], [0, 5], [1, 5]];

const LESSONS = {
  // ---------- 中级 · 指弹进阶 ----------
  'rest-free': {
    title: '靠弦和不靠弦', requires: ['fingerstyle', 'melody'],
    pitfalls: [['靠弦时把下一根弦也弹响了', '手指是「落」在下一根弦上停住，不是拨它。落下去要轻。']],
    cards: [
      { big: '不靠弦：弹完手指往手心收', small: '不碰旁边的弦。分解和弦、指弹伴奏，大多是这样弹。' },
      { big: '靠弦：弹完手指落在下一根弦上', small: '手指顺势停在相邻的低音弦上。声音更饱满、更响。' },
      { label: '听一听', big: '同一句：先不靠弦，再靠弦', small: '第二遍旋律更「站出来」。靠弦用来突出主旋律。', visual: { tab: ALTERNATE }, sound: { ...tabLine(ALTERNATE, 1, .9), accents: [4, 5, 6, 7] } },
      { big: '靠弦用食指、中指轮流', small: 'i、m、i、m，像两条腿走路。同一根手指连弹两下，就会慢、会不匀。' },
      { big: '拇指也能靠弦', small: '弹完落在上一根弦上，低音旋律更有劲。' },
      tryIt('第 1 弦空弦，i、m 轮流靠弦 8 下', '每下都落在第 2 弦上停住，8 下一样响。', { visual: { seats: ['i', 'm', 'i', 'm', 'i', 'm', 'i', 'm'] }, sound: { notes: Array(8).fill([64]), beats: each(8), lengths: Array(8).fill(.9) } }),
      quiz('想让旋律更突出，用哪种弹法？', ['靠弦', '不靠弦'], 0, '靠弦的力量全进了弦里，声音更饱满。'),
    ],
  },
  tremolo: {
    title: '轮指：一个音连成一条线', requires: ['rest-free', 'arpeggio'],
    pitfalls: [['三个高音一个响一个轻', '先放慢到一拍一组，每个手指单独练到一样响，再连起来。']],
    cards: [
      { big: '轮指：同一个高音连续弹好几下', small: '快到连成一条线，听起来像在「唱」一个长音。古典吉他的招牌技巧。' },
      { big: '四下一组：p、a、m、i', small: '拇指弹低音，无名指、中指、食指依次弹同一个高音。' },
      { label: '听一听', big: '低音 + 三下高音，一拍一组', small: '第 5 弦空弦、第 4 弦 2 品当低音，上面是第 1 弦空弦。', visual: { seats: ['p', 'a', 'm', 'i', 'p', 'a', 'm', 'i'] }, sound: TREMOLO },
      { big: '均匀比快重要', small: '三个高音要一样响、一样长，间隔一样。' },
      { big: '手指动作小，离弦近', small: '每根手指弹完不要甩远，下一下才来得及。' },
      tryIt('放慢一倍：p a m i，弹 2 分钟', '一拍半组，等每个音都匀了再加速。', { visual: { seats: ['p', 'a', 'm', 'i', 'p', 'a', 'm', 'i'] }, sound: { ...TREMOLO, beats: each(8, .5), lengths: [2, .45, .45, .45, 2, .45, .45, .45] } }),
      quiz('轮指里，a、m、i 弹的是？', ['同一个高音', '三个不同的音'], 0, '同一个音连续弹，才连成一条线。'),
    ],
  },
  percussive: {
    title: '指弹打击：打板和拍弦', requires: ['fingerstyle', 'strum-groove', 'palm-mute'],
    pitfalls: [['打板太用力，弦嗡嗡响', '用手掌外侧和拇指根「拍」下去，拍完停在弦上闷住。']],
    cards: [
      { big: '一把吉他，自己带鼓', small: '低音当底鼓，拍弦当军鼓。现在很多指弹曲都这么弹。' },
      { big: '打板：手掌拍在琴弦上', small: '落在第 2、4 拍，「啪」一声，同时把弦闷住。' },
      { label: '听一听', big: '嘭、啪、嘭、啪', small: '第 6 弦空弦当底鼓，第 2、4 拍是打板。', visual: { seats: ['嘭', '啪', '嘭', '啪'], labels: ['低音', '打板', '低音', '打板'] }, sound: SLAP },
      { big: '敲面板：手指敲琴身当鼓', small: '用指肚或指关节，别用指甲，面板会刮花。' },
      { big: '打完马上回到弹弦的位置', small: '打击是节奏的一部分，不能让后面的音晚。' },
      tryIt('Em 和弦：低音、打板、低音、打板', '先慢，节拍器 70，8 小节不断。', { visual: { seats: ['嘭', '啪', '嘭', '啪'] }, sound: { notes: [[40], Em, [40], Em], beats: [0, 1, 2, 3], hits: [1, 3], lengths: [.9, .15, .9, .15] } }),
      quiz('打板一般落在哪几拍？', ['第 2、4 拍', '第 1、3 拍'], 0, '像鼓手的军鼓，落在 2、4 拍。'),
    ],
  },

  // ---------- 大师 · 拨片与电吉他技巧 ----------
  'economy-pick': {
    title: '经济拨弦：顺路走到下一根弦', requires: ['speed-build', 'three-nps'],
    pitfalls: [['顺手了就抢拍', '经济拨弦省的是动作，不是时间。节拍器盯住每一个音。']],
    cards: [
      { big: '交替拨弦：永远下、上、下、上', small: '换弦时，有时要「绕回去」才能接上。' },
      { big: '经济拨弦：往下一根弦去，就继续下拨', small: '一下拨完这根弦，顺势落到下一根弦上，少绕一次。' },
      { label: '听一听', big: '三音一弦：下上下，下上下', small: '第 6 弦 8、10、12 品，第 5 弦 8、10、12 品。', visual: { seats: ['↓', '↑', '↓', '↓', '↑', '↓'], labels: ['8', '10', '12', '8', '10', '12'] }, sound: tabLine(ECONOMY, 1 / 3, .3) },
      { big: '下行时反过来：用上拨顺势走', small: '往更高的弦去用下拨，往更低的弦去用上拨。' },
      { big: '和交替拨弦都要会', small: '交替拨弦节奏最稳；经济拨弦在跨弦多的乐句里更省力。' },
      tryIt('第 6、5 弦三音一弦，下上下、下上下', '三连音，60 BPM 起，每次加 4。', { visual: { tab: ECONOMY }, sound: tabLine(ECONOMY, 1 / 3, .3) }),
      quiz('上行换到下一根弦时，经济拨弦用？', ['继续下拨', '一定改上拨'], 0, '顺着方向走，少绕一次。'),
    ],
  },
  trill: {
    title: '颤音：两个音飞快地来回', requires: ['legato', 'vibrato'],
    cards: [
      { big: '颤音：一个音和上面的音快速交替', small: '只拨一次，后面全靠左手击弦、勾弦。' },
      { label: '听一听', big: '第 3 弦 5 品和 7 品来回', small: '食指按住 5 品不动，无名指在 7 品上下打。', visual: { tab: [[2, 5], [2, 7]] }, sound: tabLine(repeat([[2, 5], [2, 7]], 8), .125, .12) },
      { big: '食指不动，上面的手指来回打', small: '打下去要有力，抬起来要往下勾一点，下面的音才响。' },
      { big: '均匀比快重要', small: '两个音一样响、间隔一样，再慢慢加速。' },
      tryIt('先十六分音符：5 品、7 品来回 2 拍', '只拨第一下，节拍器 60。', { visual: { tab: [[2, 5], [2, 7]] }, sound: tabLine(repeat([[2, 5], [2, 7]], 4), .25, .24) }),
      quiz('颤音拨几次弦？', ['只拨第一下', '每个音都拨'], 0, '后面全靠击弦、勾弦。'),
    ],
  },
  tapping: {
    title: '点弦：右手也来按弦', requires: ['legato', 'penta-five'],
    pitfalls: [['点完不响', '点下去要快、要准，抬起来时往下「勾」一下，左手的音才响。']],
    cards: [
      { big: '点弦：右手手指砸在指板上发声', small: '右手点、勾，左手接着击、勾，三个音一组飞快循环。' },
      { big: '经典三连：右手 12 品，左手 5 品、8 品', small: '第 1 弦：右手点 12 品，勾到左手 5 品，左手击 8 品。', visual: { tab: TAP } },
      { label: '听一听', big: '三个音一组，循环四遍', small: 'E、A、C：右手 12 品，左手 5 品、8 品。', visual: { tab: TAP }, sound: tabLine(repeat(TAP, 4), 1 / 6, .16) },
      { big: '用右手中指点，拨片还能夹在手里', small: '点完不用换手势，马上能接着拨弦。' },
      { big: '不弹的弦要闷住', small: '左手掌侧、右手掌一起压住其他弦，不然会嗡嗡响。' },
      tryIt('三连点弦，慢到每个音都清楚', '先一拍一组，60 BPM，稳了再加速。', { visual: { tab: TAP }, sound: tabLine(repeat(TAP, 2), 1 / 3, .3) }),
      quiz('点弦时，右手点完要？', ['往下勾一下，带响下一个音', '直接抬起来'], 0, '勾的那一下，就是在「拨」左手按着的音。'),
    ],
  },
  sweep: {
    title: '扫拂：一下扫过一个琶音', requires: ['economy-pick', 'arpeggio-shapes'],
    pitfalls: [['扫成了一个和弦', '左手一个音一个音按：按下一个时，松开上一个，让它闷掉。']],
    cards: [
      { big: '扫拂：琶音一根弦一个音，拨片一路扫过', small: '经济拨弦推到极限：一个方向一口气扫完。' },
      { big: '它不是扫弦', small: '每个音要分开响。前一个弹完，左手马上松开把它闷掉。' },
      { label: '听一听', big: '三根弦的小扫拂：C、E、A', small: '第 3、2、1 弦第 5 品。下拨一路扫上去，再上拨回到第 2 弦。', visual: { tab: SWEEP }, sound: tabLine(SWEEP, .25, .22) },
      { big: '左手：按一个、松一个', small: '一次只让一个音响，这是扫拂干净的关键。' },
      { big: '先慢到每个音都清楚', small: '扫拂一快就糊。录下来听，糊了就退回慢速。' },
      tryIt('C、E、A 来回扫，8 遍', '下、下、下、上。60 BPM，十六分音符。', { visual: { tab: SWEEP }, sound: tabLine(repeat(SWEEP, 2), .25, .22) }),
      quiz('扫拂和扫弦最大的区别是？', ['每个音分开响', '扫得更用力'], 0, '扫拂是琶音，不是和弦。'),
    ],
  },
  'pinch-harmonic': {
    title: '拨片泛音：失真下的尖叫', requires: ['harmonics', 'gain-types'],
    cards: [
      { big: '拨弦的同时，拇指边缘蹭一下弦', small: '弦上冒出一个高好几度的尖音。失真越大越明显。' },
      { big: '拨片只露出一点点', small: '拇指外侧几乎和拨片一起碰到弦，碰一下马上离开。' },
      { big: '位置决定音高', small: '在琴桥拾音器附近来回挪，找出最响的那个「甜点」。' },
      { label: '听一听', big: '普通的音，再一个拨片泛音', small: '第二下是用采样模拟的：比原音高一个八度加五度。', visual: { seats: ['普通的音', '拨片泛音'], labels: ['第 3 弦空弦', '高一个八度加五度'] }, sound: { notes: [[55], [74]], beats: [0, 2], lengths: [1.8, 2.5], fx: DIST, vibrato: [1] } },
      { big: '加上揉弦，尖叫更长', small: '泛音一出来就揉，像歌手拉长音。' },
      tryIt('失真下，第 3 弦空弦找拨片泛音', '一次只挪一点位置，10 下里能出 5 下就对了。', { visual: { seats: ['拨片泛音'] }, sound: { notes: [[74]], beats: [0], lengths: [2.5], fx: DIST, vibrato: [0] } }),
      quiz('拨片泛音靠什么发出来？', ['拇指边缘蹭一下弦', '左手轻点 12 品'], 0, '左手轻点是自然泛音；拨片泛音靠右手。'),
    ],
  },
  whammy: {
    title: '摇把：整把琴的音一起弯', requires: ['electric-basics', 'vibrato'],
    pitfalls: [['用完摇把琴就不准了', '换弦后重新平衡琴桥；用之前把弦拉松拉紧几次。']],
    cards: [
      { big: '摇把：压下去音变低，拉起来音变高', small: '只有浮动琴桥能往上拉；很多琴只能往下压。' },
      { label: '听一听', big: '俯冲：一个长音压下去，再回来', small: '第 4 弦 2 品的 E，压低到 A 再放回。示范用采样模拟。', visual: { tab: [[3, 2]] }, sound: { notes: [[52]], beats: [0], lengths: [3.5], bends: { 0: [{ at: .5, to: 45, over: 1 }, { at: 2, to: 52, over: .5 }] } } },
      { big: '摇把揉弦：轻轻抖', small: '比手指揉弦更宽、更柔，像夏威夷吉他。' },
      { label: '听一听', big: '一个长音，用摇把轻轻揉', visual: { tab: [[1, 5]] }, sound: { notes: [[64]], beats: [0], lengths: [3], vibrato: [0] } },
      { big: '用多了会跑音', small: '弦和琴桥的松紧变了。浮动琴桥的琴，换弦后常要重新调平衡。' },
      tryIt('第 2 弦 5 品长音，用摇把揉 4 拍', '轻轻压、放，幅度小，速度均匀。', { visual: { tab: [[1, 5]] }, sound: { notes: [[64]], beats: [0], lengths: [3], vibrato: [0] } }),
      quiz('浮动琴桥和固定琴桥，哪个能把音拉高？', ['浮动琴桥', '固定琴桥'], 0, '固定琴桥没有往上的空间。'),
    ],
  },
  'slide-guitar': {
    title: '滑棒吉他', requires: ['open-tuning', 'blues-improv'],
    pitfalls: [['滑棒压到了指板', '只轻轻贴在弦上，压到品丝或指板就会杂、会不准。']],
    cards: [
      { big: '滑棒：套在手指上的玻璃或金属管', small: '常套在无名指或小指上，其他手指还能闷弦。' },
      { big: '贴在品丝正上方，不是品格中间', small: '没有品丝帮你定音，偏一点音就不准，全靠耳朵。' },
      { big: '常配开放调弦：一贴就是一个和弦', small: '调成 Open G，滑棒贴在第 12 品，就是高一个八度的 G 和弦。' },
      { label: '听一听', big: '从下面滑进一个音', small: '滑到第 3 弦 7 品对应的 D，再轻轻揉。示范用采样模拟。', visual: { frets: { string: '第 3 弦', from: 4, to: 8, notes: [[7, 'D'], [5, 'C']], hops: [[5, 7]] } }, sound: { notes: [[60]], beats: [0], lengths: [3], bends: { 0: [{ at: 0, to: 62, over: .4 }] }, vibrato: [0] } },
      { big: '滑棒后面的弦要闷住', small: '用滑棒后面的手指轻轻搭在弦上，不然会有杂音。' },
      { big: '揉弦：沿着弦来回小幅移动', small: '不是推弦，是让滑棒在品丝上方左右晃。' },
      tryIt('从第 5 品滑到第 7 品，停住揉 2 拍', '对准品丝正上方，用耳朵对音。', { visual: { frets: { string: '第 3 弦', from: 4, to: 8, notes: [[7, 'D'], [5, 'C']], hops: [[5, 7]] } }, sound: { notes: [[60]], beats: [0], lengths: [3], bends: { 0: [{ at: 0, to: 62, over: .4 }] }, vibrato: [0] } }),
      quiz('用滑棒时，滑棒应该停在哪？', ['品丝正上方', '品格中间'], 0, '没有按到指板，音高由品丝位置决定。'),
    ],
  },
};

export const TECHNIQUE_LESSONS = LESSONS;
