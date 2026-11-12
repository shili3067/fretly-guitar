// 阶段 M · 乐理补全（见 CURRICULUM-ROADMAP.md 第 7 节）。
// 写法同 study-advanced.js：一页一句话，大字不超过 30 个字。带 chord 画面的页，示范音和 lessons.js 的指型逐音一致（测试会查）。
const quiz = (q, options, answer, why) => ({ quiz: { q, options, answer, why } });
const tryIt = (big, small, extra = {}) => ({ label: '试一试', big, small, ...extra });
const each = (count, step = 1) => Array.from({ length: count }, (_, i) => i * step);
const OPEN = { 1: 64, 2: 59, 3: 55, 4: 50, 5: 45, 6: 40 };
/** 六线谱单音：[弦下标（0 = 第 1 弦）, 品] */
const tabLine = (marks, step = 1, length = .9) => ({ notes: marks.map(([string, fret]) => [OPEN[string + 1] + fret]), beats: each(marks.length, step), lengths: Array(marks.length).fill(length) });
const scale = (midis, step = .5) => ({ notes: midis.map(midi => [midi]), beats: each(midis.length, step), lengths: Array(midis.length).fill(step * .9) });
/** 一串和弦，每个响 step 拍 */
const run = (list, step = 1) => ({ notes: list, beats: each(list.length, step), lengths: Array(list.length).fill(step * .9) });
const one = chord => ({ notes: [chord], beats: [0], lengths: [2.5] });

// 和弦的音（从低到高），和 lessons.js 的指型逐音一致
const C = [48, 52, 55, 60, 64], G = [43, 47, 50, 55, 59, 67], Am = [45, 52, 57, 60, 64], F = [41, 48, 53, 57, 60, 65];
const Em = [40, 47, 52, 55, 59, 64], Dm = [50, 57, 62, 65], D = [50, 57, 62, 66], A = [45, 52, 57, 61, 64];
const E = [40, 47, 52, 56, 59, 64], E7 = [40, 47, 50, 56, 59, 64], D7 = [50, 57, 60, 66], C7 = [48, 52, 58, 60, 64];
const Bdim = [47, 53, 59, 62], Caug = [48, 52, 56, 60], G6 = [43, 47, 50, 55, 59, 64], C9 = [48, 52, 58, 62, 67];
const Fm = [41, 48, 53, 56, 60, 65], Bb = [46, 53, 58, 62, 65];
// 只听性质、不用按的三和弦（都从 C 起）
const C_MAJ = [48, 52, 55], C_MIN = [48, 51, 55], C_DIM = [48, 51, 54], C_AUG = [48, 52, 56];

const LESSONS = {
  interval: {
    title: '音程：两个音隔多远', requires: ['semitone', 'scale', 'fretboard'],
    pitfalls: [['数度数时忘了把起点算进去', 'C 到 E：C、D、E 三个音名都要数，是三度，不是二度。']],
    cards: [
      { big: '音程：两个音之间的距离', small: '可以数半音，也可以用「几度」来叫。' },
      { big: '「度」：从下往上数音名', small: 'C 到 E：C、D、E，数到 3 个，叫三度。起点也要数。' },
      { label: '听一听', big: '大三度和小三度', small: 'C 到 E 隔 4 个半音，叫大三度；A 到 C 隔 3 个半音，叫小三度。', visual: { tab: [[4, 3], [3, 2], [4, 0], [4, 3]] }, sound: tabLine([[4, 3], [3, 2], [4, 0], [4, 3]]) },
      { big: '同一根弦上数品，最直观', small: '一品一个半音：往上 3 品是小三度，4 品是大三度，7 品是纯五度。' },
      { label: '听一听', big: '纯五度：最稳的音程', small: '第 6 弦空弦加第 5 弦 2 品。强力和弦就是根音加五度。', visual: { tab: [[5, 0], [4, 2]] }, sound: tabLine([[5, 0], [4, 2]]) },
      { label: '听一听', big: '八度：同一个音，高了一圈', small: '隔 12 个半音。第 6 弦空弦和第 4 弦 2 品都是 E。', visual: { tab: [[5, 0], [3, 2]] }, sound: tabLine([[5, 0], [3, 2]]) },
      { big: '常用音程，各隔几个半音', visual: { seats: ['小二度', '大二度', '小三度', '大三度', '纯四度', '纯五度', '八度'], labels: ['1', '2', '3', '4', '5', '7', '12'] } },
      tryIt('第 5 弦：3 品到 7 品，再 3 品到 6 品', '先大三度，再小三度。一边弹一边数品。', { visual: { tab: [[4, 3], [4, 7], [4, 3], [4, 6]] }, sound: tabLine([[4, 3], [4, 7], [4, 3], [4, 6]]) }),
      quiz('C 到 E 是什么音程？', ['大三度', '小三度'], 0, '隔 4 个半音，是大三度。'),
      quiz('强力和弦的两个音隔几度？', ['五度', '三度'], 0, '根音加五度，没有三度，所以不分大小。'),
    ],
  },
  diatonic: {
    title: '大调里的 7 个和弦', requires: ['interval', 'degree', 'chord-build'],
    cards: [
      { big: '大调音阶的每个音，都能叠一个和弦', small: '隔一个音叠一个：1-3-5、2-4-6、3-5-7……只用这个调里的音。' },
      { label: '听一听', big: 'C 大调的 7 个和弦', visual: { seats: ['C', 'Dm', 'Em', 'F', 'G', 'Am', 'Bdim'], labels: ['1', '2', '3', '4', '5', '6', '7'] }, sound: run([C, Dm, Em, F, G, Am, Bdim]) },
      { big: '规律：1、4、5 大，2、3、6 小，7 减', small: '所有大调都一样，只是换了根音。' },
      { big: '大还是小，看下面那个三度', small: 'C 到 E 是大三度，C 就是大和弦；D 到 F 是小三度，Dm 就是小和弦。' },
      { big: '7 级是减和弦，流行歌里很少用', small: '它听起来很紧张，后面「和声进阶」一章会专门讲。' },
      { big: '换一个调，规律不变', visual: { seats: ['G', 'Am', 'Bm', 'C', 'D', 'Em', 'F♯dim'], labels: ['1', '2', '3', '4', '5', '6', '7'] } },
      { big: '知道这 7 个，扒歌就只用在里面猜', small: '一首 C 大调的歌，八成的和弦都在这 7 个里。' },
      tryIt('C 大调里弹 1、4、5、1', '就是 C、F、G、C。每个和弦扫 4 下。', { sound: run([C, F, G, C]) }),
      quiz('G 大调的 6 级和弦是？', ['Em', 'E'], 0, '6 级是小和弦，G 大调的 6 级音是 E。'),
      quiz('大调里哪几级是小和弦？', ['2、3、6', '1、4、5'], 0, '1、4、5 是大和弦，7 级是减和弦。'),
    ],
  },
  'minor-key': {
    title: '小调和关系大小调', requires: ['diatonic', 'key'],
    cards: [
      { big: '小调：听起来暗一点、伤感一点' },
      { big: 'A 小调的音，和 C 大调一模一样', small: '都没有升降号。只是从 A 开始、落在 A 上。' },
      { label: '听一听', big: '同样 7 个音，换个起点', small: '先 C 大调音阶，再 A 小调音阶。感觉一下就变了。', sound: { notes: [...[48, 50, 52, 53, 55, 57, 59, 60], ...[45, 47, 48, 50, 52, 53, 55, 57]].map(midi => [midi]), beats: [...each(8, .5), ...each(8, .5).map(beat => beat + 5)], lengths: Array(16).fill(.45) } },
      { big: '这一对叫关系大小调', small: '每个大调都有一个关系小调，从大调的 6 级音开始。' },
      { big: '怎么找：大调主音往下 3 个半音', small: 'C → A，G → E，F → D。' },
      { label: '听一听', big: '一样的和弦，落在 Am 上就是小调', small: 'Am、F、G、Am：还是 C 大调那几个和弦，只是 Am 当了家。', sound: run([Am, F, G, Am]) },
      { big: '判断大调还是小调：听最后落在哪', small: '落在 C 是 C 大调；落在 Am 是 A 小调。' },
      tryIt('Am、F、G、Am，弹 4 遍', '最后一下让 Am 响完，听那种「回家了」的暗色。', { sound: run([Am, F, G, Am]) }),
      quiz('G 大调的关系小调是？', ['E 小调', 'B 小调'], 0, 'G 往下 3 个半音是 E。'),
    ],
  },
  'harmonic-minor': {
    title: '和声小调：小调里的 E 为什么是大的', requires: ['minor-key', 'sevenths'],
    cards: [
      { big: '在 A 小调里，5 级本来是 Em', small: '用 A 小调自己的音叠出来，就是 E、G、B。' },
      { big: '但很多小调歌用 E 或 E7', small: '大和弦的 5 级把人往回拉得更紧，更想回到 Am。' },
      { label: '听一听', big: '先 Em 回 Am，再 E 回 Am', small: '第二次「回家」的感觉强多了。', visual: { seats: ['Em', 'Am', 'E', 'Am'] }, sound: run([Em, Am, E, Am], 1.5) },
      { big: 'E 和弦：Em 再按一根手指', small: '第 3 弦第 1 品用食指，多出来的就是 G♯。', visual: { chord: 'E' }, sound: one(E) },
      { big: '把小调第 7 个音升高半音', small: 'A 小调的 G 升成 G♯，这种小调叫和声小调。' },
      { label: '听一听', big: '和声小调音阶：A B C D E F G♯ A', small: 'F 到 G♯ 那一下隔了 3 个半音，带一点西班牙、中东的味道。', sound: scale([57, 59, 60, 62, 64, 65, 68, 69]) },
      tryIt('Am、E、Am、E，弹 4 遍', '每个和弦扫 4 下。换 E 时只多按一根手指。', { sound: run([Am, E, Am, E], 2) }),
      quiz('A 和声小调升高了哪个音？', ['G → G♯', 'F → F♯'], 0, '升的是第 7 个音，让它离 A 只差半音。'),
    ],
  },
  'circle-fifths': {
    title: '五度圈和调号', requires: ['minor-key'],
    pitfalls: [['死记每个调的升降号', '记顺序就够了：从 C 往上数五度，每走一步多一个升号。']],
    cards: [
      { big: '每个调有几个升号或降号，是固定的', small: '谱子开头那几个 ♯ 或 ♭，叫调号。' },
      { big: '从 C 往上数五度，每步多一个升号', visual: { seats: ['C', 'G', 'D', 'A', 'E', 'B'], labels: ['0', '1♯', '2♯', '3♯', '4♯', '5♯'] } },
      { big: '从 C 往下数五度，每步多一个降号', visual: { seats: ['C', 'F', 'B♭', 'E♭', 'A♭'], labels: ['0', '1♭', '2♭', '3♭', '4♭'] } },
      { big: '两边接起来，绕成一个圈：五度圈', small: '一共 12 个调，绕一圈又回到 C。' },
      { label: '听一听', big: '沿着五度圈走：C、G、D、A', small: '每一步都往上跳五度，听着很顺。', visual: { seats: ['C', 'G', 'D', 'A'] }, sound: run([C, G, D, A], 1.5) },
      { big: '圈上挨着的调最像，只差一个音', small: '转调、借和弦，都爱找邻居。' },
      { big: '吉他手最常用：C、G、D、A、E', small: '空弦多、好按。它们的关系小调是 Am、Em、Bm、F♯m、C♯m。' },
      tryIt('跟着 D 大调音阶唱，找出升了的音', '答案是 F♯ 和 C♯：D 大调有两个升号。', { sound: scale([50, 52, 54, 55, 57, 59, 61, 62]) }),
      quiz('一个升号的大调是？', ['G 大调', 'D 大调'], 0, 'C 往上五度是 G，多一个升号 F♯。'),
    ],
  },
  cadence: {
    title: '终止式：一句话怎么收尾', requires: ['diatonic'],
    cards: [
      { big: '和弦进行也有标点符号', small: '有的像句号，有的像逗号，有的像「骗你一下」。' },
      { label: '听一听', big: '5 → 1：句号，完全结束', small: 'G 到 C，最稳。', visual: { seats: ['G', 'C'] }, sound: run([G, C], 1.5) },
      { label: '听一听', big: '4 → 1：柔和地结束', small: 'F 到 C，教堂歌里常听到，也叫「阿门终止」。', visual: { seats: ['F', 'C'] }, sound: run([F, C], 1.5) },
      { label: '听一听', big: '停在 5：逗号，话还没说完', small: 'C、F、C、G：停在 G 上，就想听下一句。', visual: { seats: ['C', 'F', 'C', 'G'] }, sound: run([C, F, C, G]) },
      { label: '听一听', big: '5 → 6：骗你一下', small: '本该回 C，却去了 Am。叫阻碍终止。', visual: { seats: ['C', 'F', 'G', 'Am'] }, sound: run([C, F, G, Am]) },
      { big: '编歌时：主歌停在 5，副歌回到 1', small: '逗号吊着胃口，句号让人安心。' },
      tryIt('先弹一个逗号，再弹一个句号', 'C、F、C、G，然后 C、F、G、C。', { visual: { seats: ['逗号', '句号'] }, sound: run([C, F, C, G, C, F, G, C]), sync: [0, 0, 0, 0, 1, 1, 1, 1] }),
      quiz('哪个听起来最像「结束了」？', ['G → C', 'C → G'], 0, '5 级回到 1 级，是最完整的句号。'),
    ],
  },
  'aug-dim': {
    title: '减和弦和增和弦', requires: ['diatonic', 'sevenths', 'f-chord'],
    cards: [
      { big: '大和弦：大三度上叠小三度', small: '小和弦反过来：小三度上叠大三度。' },
      { big: '减和弦：两个小三度叠起来', small: 'B、D、F。紧张、不稳，总想往外走。', visual: { chord: 'Bdim' }, sound: one(Bdim) },
      { big: '增和弦：两个大三度叠起来', small: 'C、E、G♯。像飘在半空，落不了地。', visual: { chord: 'Caug' }, sound: one(Caug) },
      { label: '听一听', big: '同一个根音：大、小、减、增', small: '都从 C 起，只动上面一两个音。', visual: { seats: ['大', '小', '减', '增'] }, sound: run([C_MAJ, C_MIN, C_DIM, C_AUG], 1.5) },
      { label: '听一听', big: 'Bdim 走到 C：紧张解决了', visual: { seats: ['Bdim', 'C'] }, sound: run([Bdim, C], 1.5) },
      { label: '听一听', big: '增和弦用来过渡：C、Caug、F', small: 'G 往上挪成 G♯，再顺着走到 F 和弦里的 A。', visual: { seats: ['C', 'Caug', 'F'] }, sound: run([C, Caug, F], 1.5) },
      tryIt('C、Caug、F，弹 4 遍', '每个和弦扫 2 下。听中间那一下往上推的感觉。', { sound: run([C, Caug, F], 2) }),
      quiz('减和弦是什么叠成的？', ['两个小三度', '两个大三度'], 0, '两个大三度叠起来是增和弦。'),
    ],
  },
  'extended-chords': {
    title: '六和弦、九和弦：再往上叠颜色', requires: ['aug-dim'],
    cards: [
      { big: '三和弦是骨架，往上叠的是颜色' },
      { big: '六和弦：加上 6 级音', small: 'G6 = G、B、D、E。全是空弦加两根手指，温暖、复古。', visual: { chord: 'G6' }, sound: one(G6) },
      { label: '听一听', big: '先 G，再 G6', small: '只差第 1 弦：G 按 3 品，G6 放开空弦 E。', visual: { seats: ['G', 'G6'] }, sound: run([G, G6], 2) },
      { big: '九和弦：七和弦上再叠一个三度', small: 'C9 = C、E、G、B♭、D。放克、蓝调很爱用。', visual: { chord: 'C9' }, sound: one(C9) },
      { label: '听一听', big: '先 C7，再 C9', small: '多了一个 D，听起来更「宽」。', visual: { seats: ['C7', 'C9'] }, sound: run([C7, C9], 2) },
      { big: '和弦名里的数字：叠到第几度', small: 'C7、C9、C11、C13 一路往上叠。maj7 是大七度，m 是小和弦。' },
      { big: '11、13 和弦：吉他按不全', small: '常常省掉五音甚至根音，爵士里用得最多。' },
      tryIt('G、G6、G、G6，来回弹', '每个和弦扫 4 下，只动第 1 弦那根手指。', { sound: run([G, G6, G, G6], 2) }),
      quiz('G6 比 G 多了哪个音？', ['E', 'F'], 0, 'G 往上数六度是 E。'),
    ],
  },
  'secondary-borrowed': {
    title: '副属和弦和借来的和弦', requires: ['extended-chords', 'harmonic-minor', 'barre'],
    cards: [
      { big: '每个和弦，都能有自己的「5 级」', small: '在 C 大调里，Am 的 5 级是 E7。' },
      { label: '听一听', big: 'E7 → Am：Am 更像目的地', small: 'E7 不在 C 大调里，是专门「借来」带出 Am 的。', visual: { seats: ['C', 'E7', 'Am'] }, sound: run([C, E7, Am], 1.5) },
      { label: '听一听', big: 'D7 → G：给 G 也找个 5 级', small: '歌里突然冒出的 D7、E7、A7，多半是这么来的。', visual: { seats: ['C', 'D7', 'G', 'C'] }, sound: run([C, D7, G, C], 1.5) },
      { big: '借和弦：从同名小调借一个来', small: 'C 大调借 C 小调的 Fm，一下子变得伤感。', visual: { chord: 'Fm' }, sound: one(Fm) },
      { label: '听一听', big: 'C、F、Fm、C：最常见的一借', small: 'F 里的 A 往下落半音变成 A♭，就是 Fm。', visual: { seats: ['C', 'F', 'Fm', 'C'] }, sound: run([C, F, Fm, C], 1.5) },
      { big: '再借一个：降七级 B♭', small: 'C → B♭ → F → C，一下子有了摇滚味。', visual: { chord: 'B♭' }, sound: one(Bb) },
      { label: '听一听', big: 'C、B♭、F、C', visual: { seats: ['C', 'B♭', 'F', 'C'] }, sound: run([C, Bb, F, C], 1.5) },
      tryIt('C、E7、Am，弹 4 遍', '每个和弦扫 4 下，听 E7 把你推进 Am。', { sound: run([C, E7, Am], 2) }),
      quiz('C 大调里冒出 E7，它要带你去哪？', ['Am', 'C'], 0, 'E 是 A 的 5 级，E7 专门把耳朵往 Am 推。'),
    ],
  },
  modulation: {
    title: '转调：歌中途换一个调', requires: ['secondary-borrowed', 'circle-fifths', 'capo'],
    cards: [
      { big: '转调：歌中途换到另一个调' },
      { big: '最常见：最后一遍副歌升高', small: '升半音或全音，一下子更亮、更激动。' },
      { label: '听一听', big: '先在 C 调，再升到 D 调', small: '同样的进行 1、4、5、1，整体高了一个全音。', visual: { seats: ['C 调', 'D 调'] }, sound: run([C, F, G, C, D, G, A, D]), sync: [0, 0, 0, 0, 1, 1, 1, 1] },
      { big: '用新调的 5 级铺路', small: '要转到 G，先弹 D7，耳朵就准备好了。' },
      { label: '听一听', big: 'C、F，然后 D7 把歌带到 G', visual: { seats: ['C', 'F', 'D7', 'G'] }, sound: run([C, F, D7, G], 1.5) },
      { big: '五度圈上的邻居，转得最顺', small: 'C 转 G、C 转 F，只差一个音。' },
      { big: '也可以不铺垫，直接跳过去', small: '像电影直接切到下一个场景。' },
      { big: '吉他上的办法：横按指型整体上移', small: '移两品，就升了一个全音。' },
      tryIt('C、F、G、C，再用 D7 转到 G', '最后停在 G 上，听「换了个家」的感觉。', { sound: run([C, F, G, C, D7, G]) }),
      quiz('要转到 G 调，最顺的铺路和弦是？', ['D7', 'F'], 0, 'D7 是 G 的 5 级，把耳朵推向 G。'),
    ],
  },
  modes: {
    title: '调式：同一组音，换个主人', requires: ['minor-key', 'secondary-borrowed', 'blues-improv'],
    pitfalls: [['以为调式就是背 7 个音阶', '先只学两个：多利亚、混合利底亚。用和弦来听它们的味道。']],
    cards: [
      { big: '关系大小调：同一组音，换个起点', small: '其实从 7 个音里任何一个开始都行，一共 7 种，叫调式。' },
      { big: '7 个调式', visual: { seats: ['伊奥尼亚', '多利亚', '弗里吉亚', '利底亚', '混合利底亚', '爱奥利亚', '洛克里亚'], labels: ['就是大调', '小调偏亮', '小调偏暗', '大调发飘', '大调带蓝调味', '就是小调', '很少用'] } },
      { big: '先学最常用的两个', small: '多利亚、混合利底亚。放克、摇滚、迷幻摇滚到处都是。' },
      { big: '多利亚：小调，但 6 级音升高', small: 'A 多利亚 = A 小调里的 F 换成 F♯。暗里带一点亮。' },
      { label: '听一听', big: 'Am 和 D 来回：多利亚味', small: '小调主和弦接一个大的 4 级，就是多利亚。', visual: { seats: ['Am', 'D', 'Am', 'D'] }, sound: run([Am, D, Am, D], 2) },
      { big: '混合利底亚：大调，但 7 级音降低', small: 'A 混合利底亚：A 大调里的 G♯ 换成 G。' },
      { label: '听一听', big: 'A、G、D、A：混合利底亚味', small: '大调里出现一个降七级的 G，摇滚味就来了。', visual: { seats: ['A', 'G', 'D', 'A'] }, sound: run([A, G, D, A], 1.5) },
      { big: '迷幻摇滚爱用调式', small: '一两个和弦来回弹很久，上面用调式里的音慢慢即兴。' },
      tryIt('Am、D 来回弹 8 小节', '每个和弦一小节，扫 4 下。多利亚的味道就在 D 那一下。', { sound: run([Am, D, Am, D], 2) }),
      quiz('A 多利亚和 A 小调差在哪？', ['F 变成 F♯', 'G 变成 G♯'], 0, 'G 变 G♯ 是和声小调。多利亚升的是第 6 个音。'),
    ],
  },
};

export const THEORY_LESSONS = LESSONS;
