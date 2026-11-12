// 阶段 N · 指板系统（见 CURRICULUM-ROADMAP.md 第 7 节）。
// 音阶图的点全部由程序按「这个调有哪些音 + 品的范围」算出来，音名也是算的，不手写，免得画错。
const quiz = (q, options, answer, why) => ({ quiz: { q, options, answer, why } });
const tryIt = (big, small, extra = {}) => ({ label: '试一试', big, small, ...extra });
const each = (count, step = 1) => Array.from({ length: count }, (_, i) => i * step);
const OPEN = { 1: 64, 2: 59, 3: 55, 4: 50, 5: 45, 6: 40 };
const NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
const PC = { C: 0, 'C♯': 1, D: 2, 'D♯': 3, E: 4, F: 5, 'F♯': 6, G: 7, 'G♯': 8, A: 9, 'A♯': 10, B: 11 };

/** 一个把位：从第 6 弦到第 1 弦，每根弦上在 from–to 品之间、属于这组音的格子。顺序就是从低到高 */
function position(notes, from, to) {
  const wanted = new Set(notes.map(name => PC[name]));
  const dots = [];
  for (const string of [6, 5, 4, 3, 2, 1]) {
    for (let fret = from; fret <= to; fret++) {
      const midi = OPEN[string] + fret;
      if (wanted.has(midi % 12)) dots.push([string, fret, NAMES[midi % 12]]);
    }
  }
  return dots;
}
/** 指定每根弦按哪几品（三音一弦这种范围框不住的） */
function fixed(map) {
  return [6, 5, 4, 3, 2, 1].flatMap(string => (map[string] ?? []).map(fret => [string, fret, NAMES[(OPEN[string] + fret) % 12]]));
}
const box = (dots, root) => {
  const frets = dots.map(([, fret]) => fret);
  return { from: Math.min(...frets), to: Math.max(...frets), dots, root };
};
const notesOf = dots => dots.map(([string, fret]) => [OPEN[string] + fret]);
/** 顺着点走一遍：up 只上行；both 上行再下行（带 sync，画面跟着回头） */
const walk = (dots, { both = false, step = .5 } = {}) => {
  const order = both ? [...each(dots.length), ...each(dots.length - 1).reverse()] : each(dots.length);
  return {
    sound: { notes: order.map(i => [OPEN[dots[i][0]] + dots[i][1]]), beats: each(order.length, step), lengths: Array(order.length).fill(step * .9) },
    ...(both ? { sync: order } : {}),
  };
};
const run = (list, step = 1.5) => ({ notes: list, beats: each(list.length, step), lengths: Array(list.length).fill(step * .9) });
const one = chord => ({ notes: [chord], beats: [0], lengths: [2.5] });
const shapeNotes = (frets) => frets.map((fret, i) => fret < 0 ? null : [64, 59, 55, 50, 45, 40][i] + fret).filter(midi => midi !== null).sort((a, b) => a - b);

const MINOR_PENTA = ['A', 'C', 'D', 'E', 'G'];
const C_MAJOR = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const P3 = position(MINOR_PENTA, 9, 13), P4 = position(MINOR_PENTA, 12, 15), P5 = position(MINOR_PENTA, 2, 5);
const MAJOR_LOW = position(C_MAJOR, 2, 5), MAJOR_HIGH = position(C_MAJOR, 7, 10);
const THREE_NPS = fixed({ 6: [8, 10, 12], 5: [8, 10, 12], 4: [9, 10, 12], 3: [9, 10, 12], 2: [10, 12, 13], 1: [10, 12, 13] });
const ARP_AM = position(['A', 'C', 'E'], 5, 8), ARP_C = position(['C', 'E', 'G'], 7, 10), ARP_A7 = position(['A', 'C♯', 'E', 'G'], 4, 7);
// C 的三个转位：第 1–3 弦、第 2–4 弦。每组 3 个点从低到高
const TOP_TRIADS = fixed({ 3: [5, 9, 12], 2: [5, 8, 13], 1: [3, 8, 12] });
const TOP_ORDER = [[0, 3, 6], [1, 4, 7], [2, 5, 8]]; // 每个位置在三根弦上各取一个点
const MID_TRIADS = fixed({ 4: [5, 10, 14], 3: [5, 9, 12], 2: [5, 8, 13] });
const MID_ORDER = [[0, 3, 6], [1, 4, 7], [2, 5, 8]];
const triadSound = (dots, groups) => ({
  sound: run(groups.map(group => group.map(i => OPEN[dots[i][0]] + dots[i][1]).sort((a, b) => a - b))),
  sync: groups,
});

// CAGED 五个形状的 C（和 lessons.js 指型一致）
const C_OPEN = shapeNotes([0, 1, 0, 2, 3, -1]), C_A = shapeNotes([3, 5, 5, 5, 3, -1]), C_G = shapeNotes([8, 5, 5, 5, 7, 8]);
const C_E = shapeNotes([8, 8, 9, 10, 10, 8]), C_D = shapeNotes([12, 13, 12, 10, -1, -1]);
// E 型横按挪到 3、5、8 品：G、A、C
const barreE = fret => shapeNotes([fret, fret, fret + 1, fret + 2, fret + 2, fret]);

const LESSONS = {
  'penta-five': {
    title: '五声音阶：五个把位全连起来', requires: ['penta-boxes'],
    pitfalls: [['五个把位分开背，连不起来', '每学一个新把位，都和前一个一起弹：从旧的滑进新的。']],
    cards: [
      { big: '五个把位，像五块首尾相连的拼图', visual: { seats: ['第 5 把位', '第 1 把位', '第 2 把位', '第 3 把位', '第 4 把位'], labels: ['2–5 品', '5–8 品', '7–10 品', '9–13 品', '12–15 品'] } },
      { big: '你已经会第 1、第 2 把位', small: '还差三个。学完，A 小调五声就铺满了整个指板。' },
      { big: '第 3 把位：第 9 到 13 品', small: '根音 A 在第 5 弦 12 品和第 2 弦 10 品。', visual: { box: box(P3, 'A') }, ...walk(P3) },
      { big: '第 4 把位：第 12 到 15 品', small: '第 12 品往上，就是第 1 把位的形状高了一点：从这里往上又会循环。', visual: { box: box(P4, 'A') }, ...walk(P4) },
      { big: '第 5 把位：第 2 到 5 品', small: '它也在第 14 到 17 品。往上走，接回第 1 把位。', visual: { box: box(P5, 'A') }, ...walk(P5) },
      { big: '连接规律：上一个的右边，就是下一个的左边', small: '相邻两个把位，共用一列音。' },
      { big: '每个把位，先找根音 A', small: '找到 A，其他音围着它转，就不容易迷路。' },
      tryIt('第 3 把位上行再下行，70 BPM', '八分音符。最高音不停顿，直接折回来。', { visual: { box: box(P3, 'A') }, ...walk(P3, { both: true }) }),
      quiz('五声音阶在指板上有几个把位？', ['5 个', '3 个'], 0, '五个音，就有五个把位，首尾相接。'),
    ],
  },
  caged: {
    title: 'CAGED：五个和弦形状铺满指板', requires: ['penta-five', 'barre'],
    pitfalls: [['G 型按不全', 'G 型本来就难按，平时只按其中三四根弦，知道它在哪就够了。']],
    cards: [
      { big: 'C、A、G、E、D：五个开放和弦的形状', small: '它们能挪到指板任何地方，名字就叫 CAGED。' },
      { big: '同一个 C 和弦，有五种按法', small: '从低到高，正好按 C、A、G、E、D 的顺序排。' },
      { big: 'C 型：就是开放的 C', visual: { chord: 'C' }, sound: one(C_OPEN) },
      { big: 'A 型：第 3 品横按', small: '开放 A 的形状整个往上挪，根音在第 5 弦 3 品。', visual: { chord: 'C (A 型)' }, sound: one(C_A) },
      { big: 'G 型：第 5 到 8 品', small: '开放 G 的形状。全按很难，常只按其中几根弦。', visual: { chord: 'C (G 型)' }, sound: one(C_G) },
      { big: 'E 型：第 8 品横按', small: '和 F 和弦一样的形状，根音在第 6 弦 8 品。', visual: { chord: 'C (E 型)' }, sound: one(C_E) },
      { big: 'D 型：第 10 到 13 品', small: '开放 D 的形状，根音在第 4 弦 10 品。', visual: { chord: 'C (D 型)' }, sound: one(C_D) },
      { label: '听一听', big: '五个形状依次弹：C 越来越高', visual: { seats: ['C 型', 'A 型', 'G 型', 'E 型', 'D 型'] }, sound: run([C_OPEN, C_A, C_G, C_E, C_D]) },
      { big: '走完一圈，第 12 品又是 C 型', small: '开放的 C 高了八度，圈又从头开始。' },
      tryIt('按出 C 的 A 型和 E 型，来回换', '第 3 品横按和第 8 品横按，各扫 4 下。', { visual: { seats: ['A 型', 'E 型'] }, sound: run([C_A, C_E, C_A, C_E], 2), sync: [0, 1, 0, 1] }),
      quiz('C 的 E 型横按在第几品？', ['第 8 品', '第 3 品'], 0, '根音在第 6 弦，第 6 弦第 8 品是 C。'),
    ],
  },
  'major-positions': {
    title: '大调音阶的把位', requires: ['caged', 'diatonic'],
    cards: [
      { big: '大调音阶也能铺满指板', small: '跟着 CAGED 的五个形状，它也有五个把位。先学最常用的两个。' },
      { big: '把位一：根音在第 5 弦 3 品', small: 'C 大调，第 2 到 5 品。和 A 型横按 C 在同一块地方。', visual: { box: box(MAJOR_LOW, 'C') }, ...walk(MAJOR_LOW) },
      { big: '把位二：根音在第 6 弦 8 品', small: 'C 大调，第 7 到 10 品。和 E 型横按 C 在同一块地方。', visual: { box: box(MAJOR_HIGH, 'C') }, ...walk(MAJOR_HIGH) },
      { big: '每个把位都先找根音 C', small: '从根音弹到根音，耳朵就能听出「这是 do re mi」。' },
      { big: '比大调五声多了 F 和 B', small: '大调五声是 C、D、E、G、A；把这两个半音的位置补上，就是大调音阶。' },
      { big: '换调：整个形状平移', small: '把位二往上挪 2 品，根音落在第 6 弦 10 品的 D，就成了 D 大调。' },
      tryIt('把位二上行再下行，60 BPM', '八分音符，每个音都要清楚。', { visual: { box: box(MAJOR_HIGH, 'C') }, ...walk(MAJOR_HIGH, { both: true }) }),
      quiz('C 大调的把位整体往上挪两品，变成？', ['D 大调', 'B 大调'], 0, 'C 往上两个半音是 D。'),
    ],
  },
  'three-nps': {
    title: '三音一弦：为速度而生的把位', requires: ['major-positions', 'speed-build'],
    pitfalls: [['手张不开，硬撑', '先在第 8 品以上练，品距小；手酸就停。']],
    cards: [
      { big: '每根弦都弹 3 个音', small: '三个一组，拨片「下上下、上下上」正好轮回来。' },
      { big: 'C 大调，三音一弦', small: '从第 6 弦 8 品的 C 开始，一路三个三个往上。', visual: { box: box(THREE_NPS, 'C') }, ...walk(THREE_NPS, { step: 1 / 3 }) },
      { big: '好处：每根弦的手法都一样', small: '规律整齐，适合提速跑音阶。' },
      { big: '代价：手要张得更开', small: '普通把位横跨 4 品，三音一弦常常跨 5 到 6 品。' },
      { big: '它不是新音阶，只是新排法', small: '音还是 C 大调那 7 个，只是每根弦分得更均匀。' },
      tryIt('只练第 6、5 弦这 6 个音', '三连音，60 BPM，交替拨弦。稳了再加第 4 弦。', { visual: { tab: [[5, 8], [5, 10], [5, 12], [4, 8], [4, 10], [4, 12]] }, sound: { notes: [[48], [50], [52], [53], [55], [57]], beats: each(6, 1 / 3), lengths: Array(6).fill(.3) } }),
      quiz('三音一弦最大的好处是？', ['每根弦手法一样，好提速', '不用换把位'], 0, '规律统一，拨弦和左手都更好提速。'),
    ],
  },
  'arpeggio-shapes': {
    title: '琶音：在把位里找和弦音', requires: ['major-positions', 'sevenths'],
    cards: [
      { big: '琶音：和弦里的音，一个一个弹', small: '分解和弦是伴奏；琶音形状是 solo 用的，告诉你和弦音藏在把位哪里。' },
      { big: 'A 小调琶音：A、C、E', small: '第 5 到 8 品，就藏在五声第 1 把位里。', visual: { box: box(ARP_AM, 'A') }, ...walk(ARP_AM) },
      { big: 'C 大调琶音：C、E、G', small: '第 7 到 10 品，根音在第 6 弦 8 品。', visual: { box: box(ARP_C, 'C') }, ...walk(ARP_C) },
      { big: 'A7 琶音：A、C♯、E、G', small: '第 4 到 7 品。比 A 和弦多一个 G，就是属七。', visual: { box: box(ARP_A7, 'A') }, ...walk(ARP_A7) },
      { big: '用法：solo 落在和弦音上，最稳', small: '和弦换到哪，就落在哪个和弦的音上。后面的即兴课会细讲。' },
      { big: '琶音就是大调、小调把位里挑出来的几个点', small: '它们不是新的东西，只是把位里最「站得住」的那几个音。' },
      tryIt('A 小调琶音上行再下行', '60 BPM，每个音一拍的一半。根音 A 弹重一点。', { visual: { box: box(ARP_AM, 'A') }, ...walk(ARP_AM, { both: true }) }),
      quiz('A 小调琶音有哪几个音？', ['A、C、E', 'A、C♯、E'], 0, 'C♯ 是 A 大三和弦的音。'),
    ],
  },
  'triad-sets': {
    title: '三根弦上的三和弦', requires: ['caged', 'interval'],
    pitfalls: [['三个转位分不清', '只看最低那根弦上的音：C 是原位，E 是第一转位，G 是第二转位。']],
    cards: [
      { big: '三和弦只要 3 个音，3 根弦就够', small: '小巧、干净，乐队里不抢贝斯和人声。' },
      { big: '第 1–3 弦上的 C：三个位置', small: '同样是 C、E、G，排的顺序不同，叫转位。', visual: { box: box(TOP_TRIADS, 'C') }, ...triadSound(TOP_TRIADS, TOP_ORDER) },
      { big: '看最低的音：C、E、G', small: '最低是 C 叫原位，是 E 叫第一转位，是 G 叫第二转位。' },
      { big: '第 2–4 弦上的 C：再来三个', visual: { box: box(MID_TRIADS, 'C') }, ...triadSound(MID_TRIADS, MID_ORDER) },
      { big: '换和弦时，找最近的那个', small: 'C 到 F，不用跳，手挪一两品就到。' },
      { big: '每组弦都能这么找', small: '第 3–5 弦、第 4–6 弦也一样。先把第 1–3 弦练熟。' },
      tryIt('第 1–3 弦，C 的三个位置从低到高', '每个位置扫 2 下，再往上挪。', { visual: { box: box(TOP_TRIADS, 'C') }, ...triadSound(TOP_TRIADS, TOP_ORDER) }),
      quiz('最低音是 E 的 C 和弦，叫什么？', ['第一转位', '原位'], 0, 'C 和弦里 E 是三音，在最低就是第一转位。'),
    ],
  },
  'any-key': {
    title: '在任何调里找到位置', requires: ['caged', 'circle-fifths', 'major-positions'],
    cards: [
      { big: '第 6、5 弦上的音名，是找调的地图', small: '根音在这两根弦上，形状才有地方套。' },
      { big: '第 6 弦：G、A、B、C、D、E', visual: { frets: { string: '第 6 弦', from: 2, to: 12, notes: [[3, 'G'], [5, 'A'], [7, 'B'], [8, 'C'], [10, 'D'], [12, 'E']] } }, sound: { notes: [[43], [45], [47], [48], [50], [52]], beats: each(6), lengths: Array(6).fill(.9) } },
      { big: '第 5 弦：C、D、E、F、G、A', visual: { frets: { string: '第 5 弦', from: 2, to: 12, notes: [[3, 'C'], [5, 'D'], [7, 'E'], [8, 'F'], [10, 'G'], [12, 'A']] } }, sound: { notes: [[48], [50], [52], [53], [55], [57]], beats: each(6), lengths: Array(6).fill(.9) } },
      { big: '两步：先找根音，再套形状', small: '要 D 大调：第 5 弦 5 品是 D，套上 A 型和弦和根音在第 5 弦的音阶把位。' },
      { label: '听一听', big: '同一个 E 型横按：3 品 G、5 品 A、8 品 C', small: '形状一点没变，根音换了，和弦就换了。', visual: { seats: ['G · 3 品', 'A · 5 品', 'C · 8 品'] }, sound: run([barreE(3), barreE(5), barreE(8)]) },
      { big: '音阶把位也一样，整个挪过去', small: '根音落在哪，就是哪个调。' },
      tryIt('用第 6 弦根音，按出 A 和弦', '第 5 品横按，E 型。再挪到第 3 品变成 G。', { visual: { seats: ['A', 'G'] }, sound: run([barreE(5), barreE(3)], 2) }),
      quiz('第 5 弦第 5 品是什么音？', ['D', 'E'], 0, '第 5 弦空弦是 A，往上 5 个半音是 D。'),
    ],
  },
};

export const FRETBOARD_LESSONS = LESSONS;
