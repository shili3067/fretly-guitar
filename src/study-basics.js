// 入门三章：第一次摸琴、乐理地基、新手最常问。写法同 study-cards.js：一页一句话。
const play = (list, length = .9) => ({ notes: list.map(item => Array.isArray(item) ? item : [item]), lengths: list.map(() => length) });
const strum = (notes, length = 2) => ({ notes: [notes], lengths: [length] });
const Em = [40, 47, 52, 55, 59, 64];
const C = [48, 52, 55, 60, 64];
const Am = [45, 52, 57, 60, 64];
const beats12 = Array.from({ length: 12 }, (_, i) => i / 3);
const CMajor = [60, 62, 64, 65, 67, 69, 71, 72];
const quiz = (q, options, answer, why) => ({ quiz: { q, options, answer, why } });
const tryIt = (big, small, extra = {}) => ({ label: '试一试', big, small, ...extra });

const EM = [40, 47, 52, 55, 59, 64];
const D_CHORD = [50, 57, 62, 66];
const G = [43, 47, 50, 55, 59, 67];

const hopsOf = frets => frets.slice(1).map((fret, i) => [frets[i], fret]);
const MAJOR_FRETS = [3, 5, 7, 8, 10, 12, 14, 15];
const majorOn = (string, names) => ({ string, from: 3, to: 15, notes: MAJOR_FRETS.map((fret, i) => [fret, names[i]]), hops: hopsOf(MAJOR_FRETS) });
export const C_MAJOR_FRETS = majorOn('第 5 弦', ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'C']);
const G_MAJOR_FRETS = majorOn('第 6 弦', ['G', 'A', 'B', 'C', 'D', 'E', 'F♯', 'G']);

const CARDS = {
  // 第一次摸琴
  hold: ['怎么抱琴', [
    { big: '先坐下，把琴放在右腿上', small: '习惯用右手的人都这样放。' },
    { big: '琴身贴住肚子，琴头稍微抬高', small: '琴头别往下耷拉。' },
    { big: '右小臂轻轻搭在琴身上', small: '右手自然垂到琴弦的位置。' },
    { big: '左手不用托着琴', small: '左手是用来按弦的，琴靠腿和身体稳住。' },
    tryIt('松开左手，琴不会滑下去就对了', '滑的话，把腿抬高一点或用脚凳。'),
    quiz('琴的重量应该靠什么撑住？', ['腿和身体', '左手'], 0, '左手要腾出来按弦。'),
  ]],
  tuning: ['调音：练琴前第一件事', [
    { big: '琴不准，弹得再对也难听', small: '所以每次练琴前都要先调音。' },
    { big: '六根弦从粗到细：E A D G B E', small: '第 6 弦最粗，第 1 弦最细。', visual: { seats: ['E', 'A', 'D', 'G', 'B', 'E'], labels: ['6', '5', '4', '3', '2', '1'] }, sound: play([40, 45, 50, 55, 59, 64], .8) },
    { big: '用调音器：手机 App 或夹在琴头的', small: '弹一根弦，屏幕会告诉你偏高还是偏低。' },
    { big: '偏低就把弦拧紧，偏高就放松', small: '慢慢拧，边拧边弹，别一下拧太多。' },
    tryIt('下载调音 App，把六根弦都调准', '从第 6 弦开始，一根一根来。', { sound: play([40, 45, 50, 55, 59, 64], .8) }),
    quiz('屏幕显示偏低，应该？', ['把弦拧紧', '把弦放松'], 0, '弦越紧，音越高。'),
  ]],
  strings: ['认识琴弦和格子', [
    { sync: [0, 5], big: '最细的弦是第 1 弦，最粗的是第 6 弦', small: '记住：细的是 1，粗的是 6。', visual: { seats: ['6', '5', '4', '3', '2', '1'], labels: ['最粗', '', '', '', '', '最细'] }, sound: play([40, 64], 1.5) },
    { big: '抱琴时，第 6 弦在最上面', small: '离你脸最近的那根最粗。' },
    { big: '琴颈上的金属条叫“品丝”', small: '两条金属条之间的格子，叫“品”。' },
    { big: '从琴头往琴身数：第 1 品、第 2 品', small: '越靠近琴身，声音越高。' },
    tryIt('摸到第 3 弦，再摸到第 5 品', '不看提示，自己数一数。', { visual: { frets: { string: '第 3 弦', from: 1, to: 6, notes: [[5, 'C']] } } }),
    quiz('最细的那根弦是第几弦？', ['第 1 弦', '第 6 弦'], 0, '细的是 1，粗的是 6。'),
  ]],
  'first-pluck': ['弹响空弦', [
    { big: '不按任何地方，直接弹，叫“空弦”', small: '这是最简单的第一个声音。', sound: play([64], 1.5) },
    { big: '用右手拇指，往下拨一根弦', small: '轻轻拨，不用使劲。', sound: play([40], 1.5) },
    { big: '从粗到细，一根一根弹过去', small: '听：声音越来越高。', sound: play([40, 45, 50, 55, 59, 64], .8) },
    { big: '想让弦停下，用手轻轻盖住它', small: '弹完不用的弦，别让它一直响。' },
    tryIt('从第 6 弦到第 1 弦，一根弹一下', '每根都要听清楚。', { sound: play([40, 45, 50, 55, 59, 64], .8) }),
    quiz('什么叫空弦？', ['不按品直接弹', '不弹这根弦'], 0, '不按任何地方，直接弹。'),
  ]],
  'first-note': ['按响第一个音', [
    { big: '用指尖按，手指立起来', small: '像用手指尖按门铃。' },
    { big: '按在格子里，靠近琴身这边的金属条', small: '不是按在金属条上面，也不是格子正中间。' },
    { big: '力气刚好能响就行', small: '不需要死命按。' },
    { big: '左手食指按第 1 弦第 1 品，弹响它', sound: play([65], 1.5), visual: { tab: [[0, 1]], lit: 0 } },
    tryIt('这个音弹 5 次，每次都要清楚', '如果有“沙沙”声，就再靠近金属条一点。', { sound: play([65, 65, 65], 1) }),
    quiz('手指按在哪里最好？', ['格子里靠近金属条', '金属条正上方'], 0, '靠近金属条，最省力，声音也干净。'),
  ]],
  'first-fingers': ['四根手指动起来', [
    { big: '左手食指、中指、无名指、小指', small: '分别叫 1、2、3、4 指。', visual: { seats: ['食', '中', '无名', '小'], labels: ['1', '2', '3', '4'] } },
    { big: '一根手指管一格', small: '第 1 品用 1 指，第 2 品用 2 指，以此类推。' },
    { big: '按住 1、2、3、4 品，一个一个弹', small: '这叫“爬格子”，是最经典的基本功。', visual: { tab: [[0, 1], [0, 2], [0, 3], [0, 4]], lit: 0 }, sound: play([65, 66, 67, 68]) },
    { big: '前面的手指不用急着抬起来', small: '留在弦上，换下一根时更稳。' },
    tryIt('在第 1 弦上爬 1、2、3、4 品', '慢慢来，每个音都要响。', { sound: play([65, 66, 67, 68, 65, 66, 67, 68]) }),
    quiz('第 3 品应该用哪根手指？', ['无名指', '食指'], 0, '一根手指管一格，第 3 品用 3 指。'),
  ]],
  'first-chord': ['第一个和弦：Em', [
    { big: '和弦，就是几个音一起响', small: '吉他上，一下扫过去就是和弦。', sound: strum(Em) },
    { big: 'Em 最简单，只要两根手指', small: '第 5 弦和第 4 弦，都按第 2 品。', visual: { chord: 'Em' } },
    { big: '其他弦不用按，全部空着响', visual: { chord: 'Em' }, sound: strum(Em) },
    { big: '从第 6 弦扫到第 1 弦，听到一片声音', small: '手腕放松，轻轻扫过去。', sound: strum(Em) },
    tryIt('按好 Em，一根一根弹，每根都要响', '不响的话，手指再立起来一点。', { visual: { chord: 'Em' }, sound: play([40, 47, 52, 55, 59, 64], .8) }),
    quiz('Em 和弦要用几根手指按？', ['2 根', '4 根'], 0, '它是最简单的和弦之一。'),
  ]],
  'first-change': ['换和弦：你已经能伴奏了', [
    { big: '会两个和弦，就能给歌伴奏', small: '很多老歌，来回只用两三个和弦。', sound: { notes: [EM, EM, D_CHORD, D_CHORD, EM, EM, D_CHORD, EM], beats: [0, 2, 4, 6, 8, 10, 12, 14], lengths: [1.8, 1.8, 1.8, 1.8, 1.8, 1.8, 1.8, 3] } },
    { big: '第二个和弦：D', small: '只弹细的四根弦，第 5、6 弦别碰。', visual: { chord: 'D' }, sound: { notes: [D_CHORD], lengths: [2] } },
    { big: '先不弹，只在空中换', small: '手离开琴弦，摆出 Em，再摆出 D，来回 10 次。', visual: { chord: 'D' } },
    { big: '换之前，先在心里看一眼下一个指型', small: '手还没动，脑子先到位。', visual: { chord: 'Em' } },
    { label: '试一试', big: 'Em 扫 4 下，D 扫 4 下', small: '慢一点没关系，拍子别停。', sound: { hits: [0, 1, 2, 3, 4, 5, 6, 7], notes: [EM, EM, EM, EM, D_CHORD, D_CHORD, D_CHORD, D_CHORD] } },
    { label: '试一试', big: '跟着这段，每个和弦扫 2 下', small: '跟上了，你就是在伴奏。', sound: { notes: [EM, EM, D_CHORD, D_CHORD, EM, EM, D_CHORD, EM], beats: [0, 2, 4, 6, 8, 10, 12, 14], lengths: [1.8, 1.8, 1.8, 1.8, 1.8, 1.8, 1.8, 3] } },
    quiz('D 和弦要弹几根弦？', ['细的 4 根', '全部 6 根'], 0, '第 5、6 弦不弹，图上标了 ×。'),
  ]],
  // 入门只教了 Em 和 D；后面的课都要用 C、Am、G，这一课把它们一个一个教会。排在「左右手基本功」第一节。
  'open-chords': ['三个最常用的和弦：C、Am、G', [
    { big: '再学三个和弦，就能弹一大半的歌', small: '加上学过的 Em 和 D，一共五个。很多歌只用其中三四个。', sound: { notes: [C, Am, G, C], beats: [0, 2, 4, 6], lengths: [1.8, 1.8, 1.8, 3] } },
    { big: 'C 和弦：三根手指，斜着排', small: '1 指按第 2 弦 1 品，2 指按第 4 弦 2 品，3 指按第 5 弦 3 品。第 6 弦不弹。', visual: { chord: 'C' }, sound: strum(C) },
    { big: 'Am 和弦：从 C 只挪一根手指', small: '1、2 指不动，把 3 指从第 5 弦挪到第 3 弦 2 品。第 6 弦还是不弹。', visual: { chord: 'Am' }, sound: strum(Am) },
    { big: 'G 和弦：手要张开一点', small: '1 指按第 5 弦 2 品，2 指按第 6 弦 3 品，3 指按第 1 弦 3 品。六根弦都弹。', visual: { chord: 'G' }, sound: strum(G) },
    { big: '一次只学一个，按响了再学下一个', small: '顺序是 C → Am → G。每学一个，都逐根弹一遍，该响的弦都响了才算数。' },
    tryIt('C 扫 4 下，Am 扫 4 下', '这两个和弦只差一根手指，是最好换的一对。', { sound: { hits: [0, 1, 2, 3, 4, 5, 6, 7], notes: [C, C, C, C, Am, Am, Am, Am] } }),
    tryIt('C、Am、G 各扫 2 下，连起来', '卡住就停下来摆好再扫，这一步先不管拍子。', { sound: { notes: [C, C, Am, Am, G, G, C], beats: [0, 2, 4, 6, 8, 10, 12], lengths: [1.8, 1.8, 1.8, 1.8, 1.8, 1.8, 3] } }),
    quiz('C 换成 Am，要动几根手指？', ['1 根', '3 根'], 0, '只有 3 指换位置，1、2 指留在原地。'),
  ], ['first-change']],
  'first-tune': ['弹出第一段旋律', [
    { big: '只用两根弦，就能弹《欢乐颂》', small: '贝多芬写的，人人都听过。', sound: play([64, 64, 65, 67, 67, 65, 64, 62]) },
    { big: '第一段：1 弦 0、0、1、3', small: '数字是第几品，0 是空弦。', visual: { tab: [[0, 0], [0, 0], [0, 1], [0, 3]], lit: 0 }, sound: play([64, 64, 65, 67]) },
    { big: '接着：1 弦 3、1、0，再到 2 弦 3', visual: { tab: [[0, 3], [0, 1], [0, 0], [1, 3]] }, sound: play([67, 65, 64, 62]) },
    { big: '八个音连起来，就是一句旋律', sound: play([64, 64, 65, 67, 67, 65, 64, 62]) },
    tryIt('慢慢弹完这八个音', '恭喜，你已经会弹旋律了。', { sound: play([64, 64, 65, 67, 67, 65, 64, 62]) }),
    quiz('谱上写 0 是什么意思？', ['弹空弦', '不弹'], 0, '0 就是不按，直接弹。'),
  ]],
  // 乐理地基
  'note-names': ['音的名字', [
    { big: '音有七个名字：C D E F G A B', small: '用完了就重新开始，一圈一圈循环。', visual: { seats: ['C', 'D', 'E', 'F', 'G', 'A', 'B'] }, sound: play([60, 62, 64, 65, 67, 69, 71]) },
    { big: '它们就是 do re mi fa sol la si', small: '这一课先记住：C 唱作 do。', visual: { seats: ['do', 're', 'mi', 'fa', 'sol', 'la', 'si'], labels: ['C', 'D', 'E', 'F', 'G', 'A', 'B'] }, sound: play([60, 62, 64, 65, 67, 69, 71]) },
    { big: '简谱里写成 1 2 3 4 5 6 7', small: '三种写法，说的是同一件事。', visual: { seats: ['1', '2', '3', '4', '5', '6', '7'], labels: ['do', 're', 'mi', 'fa', 'sol', 'la', 'si'] } },
    tryIt('跟着声音唱 do re mi fa sol la si', '唱不准也没关系，先听熟。', { sound: play([60, 62, 64, 65, 67, 69, 71]) }),
    quiz('这一课里，do 对应哪个字母？', ['C', 'G'], 0, 'C D E F G A B 依次唱作 do re mi fa sol la si。'),
  ]],
  semitone: ['半音和全音', [
    { big: '吉他上，相邻两格，差一个半音', small: 'F 和 F♯ 紧挨着，这是音乐里最小的距离。', sound: play([65, 66], 1.2), visual: { frets: { string: '第 1 弦', from: 1, to: 4, notes: [[1, 'F'], [2, 'F♯']], hops: [[1, 2]] } } },
    { big: '隔一格，差两个半音，就叫一个全音', small: 'F 跳到 G，中间跨过了 F♯ 那一格。', sound: play([65, 67], 1.2), visual: { frets: { string: '第 1 弦', from: 1, to: 4, notes: [[1, 'F'], [3, 'G']], ghosts: [[2, 'F♯']], hops: [[1, 3]] } } },
    { big: '名字挨着，格子不一定挨着', small: 'C 和 D 名字相邻，但中间还夹着 C♯ 这一格，所以是全音。', sound: play([48, 50], 1.2), visual: { frets: { string: '第 5 弦', from: 3, to: 6, notes: [[3, 'C'], [5, 'D']], ghosts: [[4, 'C♯']], hops: [[3, 5]] } } },
    { big: '只有 E 到 F、B 到 C，才真的紧挨着', small: '它们中间没有夹别的音，只差一个半音。', visual: { frets: { string: '第 5 弦', from: 2, to: 8, notes: [[2, 'B'], [3, 'C'], [7, 'E'], [8, 'F']], ghosts: [[4, 'C♯'], [5, 'D'], [6, 'D♯']], hops: [[2, 3], [7, 8]] } }, sound: play([47, 48, 52, 53], 1) },
    { big: '升高半音加 ♯，降低半音加 ♭', small: '往琴身走一格是升，往琴头退一格是降。C♯ 和 D♭ 是同一格。', visual: { frets: { string: '第 5 弦', from: 3, to: 6, notes: [[3, 'C'], [4, 'C♯'], [5, 'D']], hops: [[3, 4]] } } },
    tryIt('在第 1 弦上按 1 品、2 品、3 品，各弹一下', '每走一格高一个半音；从 1 品直接跳到 3 品，就是一个全音。', { sound: play([65, 66, 67], 1.2), visual: { frets: { string: '第 1 弦', from: 1, to: 4, notes: [[1, 'F'], [2, 'F♯'], [3, 'G']], hops: [[1, 2], [2, 3]] } } }),
    quiz('吉他上相邻两格，差多少？', ['一个半音', '一个全音'], 0, '每一格就是一个半音。'),
  ]],
  scale: ['大调音阶', [
    { big: '音阶，就是按规律排好的一串音', sound: play(CMajor, .6) },
    { big: '规律是：全全半、全全全半', small: '全音跨两格，半音走一格。从哪个音开始，都按这个规律走。', visual: { frets: C_MAJOR_FRETS }, sound: play([48, 50, 52, 53, 55, 57, 59, 60], .6) },
    { big: '从 C 开始走，正好就是 C D E F G A B', visual: { seats: ['C', 'D', 'E', 'F', 'G', 'A', 'B'] }, sound: play(CMajor, .6) },
    { big: '从 G 开始走，F 要升高成 F♯', small: '换到第 6 弦第 3 品，格子形状和 C 大调一模一样，只是名字变了。', visual: { frets: G_MAJOR_FRETS }, sound: play([43, 45, 47, 48, 50, 52, 54, 55], .6) },
    tryIt('在第 5 弦上，照图一格一格弹上去', '依次是 3、5、7、8、10、12、14、15 品。只用一根手指慢慢挪，听：就是 do re mi fa sol la si do。', { sound: play([48, 50, 52, 53, 55, 57, 59, 60]), visual: { frets: C_MAJOR_FRETS } }),
    quiz('大调音阶的规律是？', ['全全半全全全半', '半半全全全半全'], 0, '七个音，一共五个全音、两个半音。'),
  ]],
  'chord-build': ['和弦是怎么组成的', [
    { sync: [0, 2, 4, [0, 2, 4]], big: '和弦：隔一个音，叠三个音', small: '从 C 开始：C、E、G。', visual: { seats: ['C', 'D', 'E', 'F', 'G'], on: [0, 2, 4] }, sound: play([60, 64, 67, [60, 64, 67]]) },
    { big: '第一个音最重要，叫根音', small: '和弦的名字，就是根音的名字。', visual: { seats: ['C', 'E', 'G'], on: [0] } },
    { big: '大和弦听起来明亮', small: 'C 大和弦：C E G。', sound: strum([60, 64, 67]) },
    { big: '小和弦听起来柔和、伤感', small: '中间的音低半音：C E♭ G，叫 Cm。', sound: strum([60, 63, 67]) },
    { big: '写 C 是大和弦，写 Cm 是小和弦', small: '字母后面带 m 的，就是小和弦。', visual: { seats: ['C', 'Cm'], labels: ['明亮', '柔和'] } },
    { label: '听一听', big: '先听 C，再听 Am，感觉有什么不同', small: '一个亮，一个暗。这两个和弦怎么按，后面会教。', sound: { notes: [C, Am], beats: [0, 2], lengths: [1.8, 1.8] } },
    quiz('Am 是什么和弦？', ['小和弦', '大和弦'], 0, '带 m 的是小和弦。'),
  ]],
  'note-value': ['音符的长短', [
    { big: '四分音符：响一拍', small: '最基本的长度。', visual: { seats: ['♩', '♩', '♩', '♩'], labels: ['1', '2', '3', '4'] }, sound: play([60, 60, 60, 60], .9) },
    { big: '八分音符：响半拍，两个等于一拍', visual: { seats: ['♪', '♪', '♪', '♪'], labels: ['1', '&', '2', '&'] }, sound: { notes: Array(4).fill([60]), beats: [0, .5, 1, 1.5], lengths: Array(4).fill(.45) } },
    { big: '二分音符响两拍，全音符响四拍', sound: { notes: [[60], [60]], beats: [0, 2], lengths: [1.9, 1.9] } },
    { big: '休止符：这段时间不弹，但拍子照走' },
    { big: '音符后面加一个点，长度多一半', small: '附点四分音符，就是一拍半。' },
    { big: '4/4 拍：一小节 4 拍，四分音符算一拍', small: '3/4 拍就是一小节 3 拍。', visual: { seats: ['4', '4'], labels: ['每小节几拍', '谁算一拍'] } },
    tryIt('数着 1 2 3 4，弹第 1 弦空弦', '1、2 各弹一下，3 弹一下一直拖到 4。前两个是四分音符，最后一个是二分音符。', { sound: { hits: [0, 1, 2, 3], notes: [[64], [64], [64]], beats: [0, 1, 2], lengths: [.9, .9, 1.9] } }),
    quiz('八分音符响多久？', ['半拍', '两拍'], 0, '两个八分音符等于一拍。'),
  ]],
  key: ['什么叫“调”', [
    { big: '调，就是一首歌把谁当成“家”', small: '旋律走来走去，最后总想回到这个音。' },
    { big: 'C 调：家是 C', small: '调的名字，就是 do 所在的音：C 调的 do 是 C，D 调的 do 就是 D。', sound: play([67, 65, 64, 62, 60], 1) },
    { big: '换一个调，整首歌变高或变低', small: '旋律听起来还是同一首。', sound: { notes: [[60], [64], [67], [62], [66], [69]], beats: [0, 1, 2, 4, 5, 6], lengths: Array(6).fill(.9) } },
    { big: '谱上写 1=C，就是 C 调', small: '吉他谱常写 key = C。' },
    { big: '唱不上去，就换一个低一点的调', small: '调是可以选的，舒服最重要。' },
    tryIt('在第 5 弦上弹 3、5、7 品，再回到 3 品', '第 3 品是 do。回到它，像回了家；停在别的音上，总觉得没说完。', { sound: play([48, 50, 52, 48], 1.1) }),
    quiz('C 调的“家”是哪个音？', ['C', 'G'], 0, '调的名字，就是家的名字。'),
  ]],
  fretboard: ['指板上怎么找音', [
    { big: '先记住六根空弦：E A D G B E', visual: { seats: ['E', 'A', 'D', 'G', 'B', 'E'], labels: ['6', '5', '4', '3', '2', '1'] } },
    { big: '从空弦往上，每一格高一个半音', small: '第 6 弦：第 1 品 F，第 3 品 G，第 5 品 A。', visual: { seats: ['E', 'F', 'G', 'A'], labels: ['空弦', '1', '3', '5'] }, sound: play([40, 41, 43, 45]) },
    { big: '第 12 品，音名和空弦一样', small: '只是更高。同名的两个音之间这段距离，叫一个八度。', sound: play([40, 52], 1.5) },
    { big: '同一个音，能在好几个地方按出来', small: '1 弦空弦 = 2 弦第 5 品 = 3 弦第 9 品。', visual: { seats: ['1 弦 0', '2 弦 5', '3 弦 9'] }, sound: play([64, 64, 64], 1) },
    tryIt('在第 6 弦上找到 C', '从 E 开始数：F、G、A、B、C，在第 8 品。', { sound: play([48], 1.5) }),
    quiz('第 12 品的音和空弦比？', ['同名，高一个八度', '完全不同的音'], 0, '12 品正好把弦分成两半。'),
  ]],
  range: ['吉他的音域', [
    { big: '吉他能弹的音，远不止低中高三个', small: '每一个半音都是一个不同的音。' },
    { big: '最低的音：第 6 弦空弦', small: '也就是低音 E。', sound: play([40], 2) },
    { big: '最高的音：第 1 弦最高的那一格', small: '有的琴到 19 品，有的到 22、24 品。', sound: play([84], 2) },
    { big: '总共大约 3 个半到 4 个八度', small: '也就是四十多个不同的音。', sound: play([40, 52, 64, 76], 1) },
    { big: '低中高，只是说音大概在哪个区域', small: '粗弦偏低，细弦偏高。', visual: { seats: ['6 5 弦', '4 3 弦', '2 1 弦'], labels: ['低', '中', '高'] }, sound: play([40, 55, 71], 1.2) },
    tryIt('先弹第 6 弦空弦，再弹第 1 弦第 12 品', '一个很低，一个很高。它们都是 E，中间隔了三个八度。', { sound: play([40, 76], 1.6) }),
    quiz('吉他的音域大约是？', ['3 个半到 4 个八度', '只有 3 个音'], 0, '低中高只是粗略的分区。'),
  ]],
  capo: ['变调夹', [
    { big: '变调夹：把琴弦夹短', small: '弦变短了，整把琴的音就变高。' },
    { big: '夹第几品，整首歌就升高几个半音', small: '谱上写 Capo = 2，就是夹在第 2 品。' },
    { big: '手指按法不变，声音变高', small: '夹在第 3 品，弹 C 指型，实际是 E♭ 调。', visual: { seats: ['C 指型', 'E♭ 调'], labels: ['手按的', '听到的'] } },
    { big: '用处一：让歌手唱得舒服', small: '调太低或太高，夹一夹就合适了。' },
    { big: '用处二：把难按的和弦变简单', small: '有的调全是横按，用变调夹就能换成好按的和弦。' },
    { big: '没有变调夹？用大横按或者换个调', small: '食指横按就相当于变调夹；或者直接换一个好弹的调。' },
    quiz('夹在第 2 品，整首歌会？', ['升高 2 个半音', '降低 2 个半音'], 0, '夹第几品，就升高几个半音。'),
  ]],
  'score-marks': ['谱上的线和记号', [
    { big: '两个相同的音用弧线连起来：只弹第一个', small: '这叫延音线，第二个音不用再弹，一直响着。', sound: play([64], 2) },
    { big: '两个不同的音用弧线连起来：只拨一次', small: '后一个音靠左手弄响。这类技巧后面有一课专门教。', sound: { notes: [[60], [62]], beats: [0, .5], lengths: [.5, 1.4] } },
    { big: 'let ring：让音一直响，别按断', small: '后面的虚线画到哪，就响到哪。' },
    { big: '× 在和弦图上，是这根弦不弹', small: '在谱线上，× 常表示闷音，或按当前和弦弹这根弦。' },
    { big: 'Capo = 2：把变调夹夹在第 2 品', small: '变调夹是夹在琴颈上的小夹子。谱上的品数，都从它后面算起。' },
    { big: '反复记号：这一段再弹一遍', small: '带 1、2 的房子：第一遍走 1，第二遍走 2。' },
    quiz('两个相同的音用弧线连着，要弹几次？', ['1 次', '2 次'], 0, '延音线表示一直响，不重新弹。'),
  ]],
  sixteenth: ['十六分音符', [
    { big: '一拍分成四份，就是十六分音符', small: '数成 1 e & a。', visual: { seats: ['1', 'e', '&', 'a'] }, sound: { hits: [0, .25, .5, .75, 1, 1.25, 1.5, 1.75] } },
    { big: '比八分音符快一倍', sound: { hits: [0, .5, 1, 1.5, 2, 2.25, 2.5, 2.75, 3, 3.25, 3.5, 3.75] } },
    { big: '先放慢，慢到每个音都数得清', small: '节拍器调到 50 以下也没关系。' },
    tryIt('跟着声音念 1 e & a', '念准了再用手弹。', { sound: { hits: [0, .25, .5, .75, 1, 1.25, 1.5, 1.75] } }),
    quiz('一拍里有几个十六分音符？', ['4 个', '2 个'], 0, '一拍平分成四份。'),
  ]],
  triplet: ['三连音和 12/8 拍', [
    { big: '三连音：一拍平均分成三份', small: '数成“一 二 三”，三个音一样长。', visual: { seats: ['1', '2', '3'] }, sound: { hits: [0, 1 / 3, 2 / 3, 1, 4 / 3, 5 / 3] } },
    { big: '谱上写一个小小的 3', small: '括号里的音，就是三连音。' },
    { big: '12/8 拍：每拍都分成三份', small: '一小节四大拍，每拍三下，慢歌很常见。', visual: { seats: ['1', '2', '3', '2', '2', '3', '3', '2', '3', '4', '2', '3'], on: [0, 3, 6, 9] }, sound: { hits: beats12 } },
    tryIt('跟着声音数：一二三、二二三', '大拍落在每组第一个。', { sound: { hits: beats12 } }),
    quiz('三连音是把一拍分成几份？', ['3 份', '4 份'], 0, '三个音平均分一拍。'),
  ]],
  'alt-tuning': ['特殊调弦', [
    { big: '有些曲子，要把弦调成别的音', small: '这样能弹出特别的和声。' },
    { big: '标准调弦：E A D G B E', small: '大多数曲子都用这个。', visual: { seats: ['E', 'A', 'D', 'G', 'B', 'E'], labels: ['6', '5', '4', '3', '2', '1'] } },
    { big: 'DADGAD：第 6、2、1 弦各调低一个全音', small: '第 6 弦 D，第 5 弦 A，第 4 弦 D，第 3 弦 G，第 2 弦 A，第 1 弦 D。', visual: { seats: ['D', 'A', 'D', 'G', 'A', 'D'], labels: ['6', '5', '4', '3', '2', '1'] }, sound: play([38, 45, 50, 55, 57, 62], .8) },
    { big: '换了调弦，和弦指法也要跟着变', small: '谱上的数字仍然是第几品，照着按就行。' },
    { big: '弹完记得调回标准调弦', small: '慢慢拧，别把弦拧断。' },
    quiz('DADGAD 里第 6 弦是什么音？', ['D', 'E'], 0, '第 6 弦从 E 调低一个全音到 D。'),
  ]],
  // 新手最常问
  'sore-fingers': ['手指好疼，正常吗', [
    { big: '刚开始手指疼，完全正常', small: '每个学吉他的人都经历过。' },
    { big: '一般练几周，指尖就会长出茧', small: '长了茧，就不怎么疼了。' },
    { big: '疼了就休息，一天练几次短的', small: '每次 10 分钟，比一次练 1 小时好。' },
    { big: '手腕或手掌疼，要马上停', small: '那不是长茧的疼，先检查姿势。' },
    quiz('手腕疼的时候应该？', ['停下来，检查姿势', '忍着继续练'], 0, '指尖疼正常，手腕疼要重视。'),
  ]],
  buzz: ['为什么有“沙沙”的杂音', [
    { big: '最常见：手指离金属条太远', small: '往金属条靠近一点，再弹。' },
    { big: '手指碰到了隔壁的弦', small: '手指立起来，只用指尖。' },
    { big: '按得不够实', small: '稍微加一点力，能响就够了。' },
    { big: '都对了还响？可能是琴的问题', small: '弦太低或琴颈弯了，请琴行调一下。' },
    tryIt('一根一根弹，找出哪根有杂音', '只调整那根手指。'),
    quiz('有杂音，第一步先试什么？', ['手指靠近金属条', '换一把琴'], 0, '大多数杂音是手指位置的问题。'),
  ]],
  'out-of-tune': ['为什么琴老是不准', [
    { big: '琴弦每天都会慢慢变松', small: '天气和温度也会影响。' },
    { big: '新弦走音更快，弹几天就稳了', small: '这是正常现象。' },
    { big: '所以，每次练琴前都调一下', small: '只需要 1 分钟。' },
    { big: '弦很旧了也会不准，该换就换', small: '常弹的琴，几个月换一次。' },
    quiz('新换的弦老走音，正常吗？', ['正常，过几天会稳定', '不正常，琴坏了'], 0, '新弦需要时间拉伸。'),
  ]],
  'how-long': ['每天要练多久', [
    { big: '每天 15 分钟，比周末练 3 小时好', small: '手的记忆，需要每天提醒。' },
    { big: '慢慢练对，比快快练错有用', small: '练错的动作，手也会记住。' },
    { big: '每次只练一个小目标', small: '比如今天只把 Em 换 D 练顺。', visual: { seats: ['Em 换 D', '逐根弹响', '加一点速度'], labels: ['今天', '明天', '后天'] } },
    { big: '学会一首歌，需要的是时间', small: '一两个月弹出第一首歌，很常见。', visual: { seats: ['按响和弦', '换得上和弦', '弹完一首歌'], labels: ['第 1 周', '第 2–4 周', '第 2 个月'] } },
    quiz('哪种练法更好？', ['每天 15 分钟', '一周练一次，每次 2 小时'], 0, '短时间、高频率最有效。'),
  ]],
  'f-chord': ['F 和弦怎么也按不响', [
    { big: 'F 和弦是新手的第一道坎', small: '按不响很正常，不是你不行。' },
    { big: '因为食指要同时压住好几根弦', small: '这需要时间练出力量。' },
    { big: '先用简单版：Fmaj7', small: '少按几根弦，好听又好按。', visual: { chord: 'Fmaj7' } },
    { big: '大多数人，要练两三周才按得响', small: '每天练几次，别一次练太久。' },
    quiz('F 和弦按不响，可以先？', ['用简单版 Fmaj7', '放弃学吉他'], 0, '先用简单版，继续弹歌。'),
  ]],
  'small-hands': ['手小、手指短，能学吗', [
    { big: '能，手小不是问题', small: '很多演奏家的手都不大。' },
    { big: '手腕往前送，手指更够得着', small: '姿势比手的大小更重要。' },
    { big: '可以选小一点的琴，琴颈细一点的', small: '36 寸、38 寸的琴都可以。' },
    { big: '越靠近琴身，格子越窄', small: '以后可以用变调夹（夹在琴颈上的小夹子）把整首歌挪到窄的地方弹，手小的人更轻松。' },
    quiz('手小可以学吉他吗？', ['可以，姿势更重要', '不可以'], 0, '姿势对了，手小也能弹好。'),
  ]],
  'lost-rhythm': ['一弹节奏就乱', [
    { big: '先放慢，慢到不会错为止', small: '节拍器调到 50，甚至更慢。' },
    { big: '用脚踩拍子，身体先动起来', small: '手跟着脚走。跟着声音踩四下。', visual: { seats: ['踩', '踩', '踩', '踩'], labels: ['1', '2', '3', '4'] }, sound: { hits: [0, 1, 2, 3] } },
    { big: '换和弦时断拍，就先只练换和弦', small: '把难的部分单独拿出来。' },
    { big: '稳定地弹，比弹得快重要得多', small: '同一个速度连着弹稳三遍，再往上加一点。', visual: { seats: ['50', '50', '50', '54'], labels: ['稳', '稳', '稳', '再加'] } },
    quiz('节奏一直乱，第一步？', ['放慢速度', '加快速度'], 0, '慢下来才听得清哪里错了。'),
  ]],
  'what-to-buy': ['新手买什么琴', [
    { big: '弹唱选钢弦的民谣吉他', small: '声音亮，适合配唱歌。' },
    { big: '手指怕疼，可以选尼龙弦的古典吉他', small: '弦软，声音暖，但琴颈更宽。' },
    { big: '记得买调音器、拨片、备用弦' },
    { big: '买的时候看看弦是否太高', small: '弦离指板太高，会很难按。' },
    quiz('哪种吉他的弦更软？', ['尼龙弦', '钢弦'], 0, '尼龙弦手感软，更不容易疼。'),
  ]],
};

const groups = [
  ['入门 1 · 第一次摸琴', ['hold', 'tuning', 'strings', 'first-pluck', 'first-note', 'first-tune', 'first-fingers', 'first-chord', 'first-change', 'open-chords']],
  ['入门 2 · 乐理地基', ['note-names', 'semitone', 'scale', 'chord-build', 'note-value', 'score-marks', 'sixteenth', 'triplet', 'key', 'fretboard', 'range', 'capo', 'alt-tuning']],
  ['入门 3 · 新手最常问', ['sore-fingers', 'buzz', 'out-of-tune', 'how-long', 'f-chord', 'small-hands', 'lost-rhythm', 'what-to-buy']],
];

function toLesson(id) {
  const [title, cards, requires = []] = CARDS[id];
  const first = cards[0];
  const quizzes = cards.filter(card => card.quiz).map(card => card.quiz);
  const model = `${first.big}${first.small ? `。${first.small}` : ''}`;
  return {
    id, title, cardOnly: true, minutes: Math.max(2, Math.ceil(cards.length / 2)), requires,
    hook: first.big, analogy: first.small ?? first.big, why: title,
    explain: cards.filter(card => card.big).map(card => card.big),
    steps: cards.filter(card => card.label).map(card => card.big),
    pitfalls: [],
    teach: { prompt: `用自己的话讲讲：${title}`, keywords: [model.slice(0, 2)], model },
    quiz: quizzes,
  };
}

export const basicChapters = groups.map(([title, ids]) => ({ title, lessons: ids.map(toLesson) }));
export const basicCards = Object.fromEntries(Object.entries(CARDS).map(([id, [, cards]]) => [id, cards]));
