// 必修课插图：全部是站内画的 SVG / HTML 小图，不用外部图片。
// figure(spec) 按 spec.type 画图；颜色用 CSS 变量，深浅主题都能看。
import { chordDiagram } from './views.js';

const svg = (w, h, body, label = '') =>
  `<svg class="fig-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${body}</svg>`;
const t = (x, y, s, cls = '', size = 14) => `<text x="${x}" y="${y}" class="${cls}" font-size="${size}" text-anchor="middle">${s}</text>`;

/** 强弱拍：圆的大小 = 力度 */
function beats({ labels = ['强', '弱', '次强', '弱'], sizes = [1, .45, .75, .45], counts = ['1', '2', '3', '4'] }) {
  const step = 480 / labels.length;
  return svg(520, 130, labels.map((label, i) => {
    const x = 40 + step * i + step / 2 - 20;
    return `<circle cx="${x}" cy="55" r="${10 + sizes[i] * 30}" class="${sizes[i] >= .9 ? 'fill-accent' : 'fill-soft'}"/>
      ${t(x, 60, counts[i], 'on-fill', 16)}${t(x, 118, label, 'muted', 14)}`;
  }).join(''), '强弱拍');
}

/** 扫弦节奏型：箭头大小表示重音 */
function strum({ strokes, accents = [], counts }) {
  const list = strokes.split(' ');
  const step = 480 / list.length;
  const names = counts ?? list.map((_, i) => i % 2 ? '&' : String(i / 2 + 1));
  return svg(520, 130, list.map((arrow, i) => {
    const x = 20 + step * i + step / 2;
    const big = accents.includes(i);
    const glyph = arrow === '·' ? '·' : arrow;
    return `<rect x="${x - step / 2 + 3}" y="8" width="${step - 6}" height="84" rx="8" class="cell"/>
      ${big ? t(x, 26, '&gt;', 'accent', 15) : ''}
      ${t(x, big ? 78 : 70, glyph, arrow === '↑' ? 'up' : arrow === '·' ? 'muted' : 'accent', big ? 46 : arrow === '·' ? 30 : 30)}
      ${t(x, 118, names[i], 'muted', 13)}`;
  }).join(''), '扫弦节奏型');
}

/** 一排图标节奏（We Will Rock You 式的「踩 踩 拍」） */
function pattern({ items, caption }) {
  const step = 480 / items.length;
  return svg(520, caption ? 140 : 120, items.map(([emoji, label, strong], i) => {
    const x = 20 + step * i + step / 2;
    return `<rect x="${x - step / 2 + 4}" y="10" width="${step - 8}" height="80" rx="10" class="${strong ? 'cell strong' : 'cell'}"/>
      <text x="${x}" y="64" font-size="${strong ? 38 : 30}" text-anchor="middle">${emoji}</text>${t(x, 112, label, 'muted', 14)}`;
  }).join('') + (caption ? t(260, 136, caption, 'muted', 13) : ''), '节奏图');
}

/** 直八分 vs 摇摆：点的位置 */
function swing() {
  const row = (y, label, ratio) => {
    const dots = Array.from({ length: 4 }, (_, beat) => [beat, beat + ratio]).flat();
    return `${t(55, y + 5, label, 'muted', 14)}<line x1="100" x2="500" y1="${y}" y2="${y}" class="stroke-soft"/>
      ${Array.from({ length: 5 }, (_, i) => `<line x1="${100 + i * 100}" x2="${100 + i * 100}" y1="${y - 14}" y2="${y + 14}" class="stroke-soft"/>`).join('')}
      ${dots.map((d, i) => `<circle cx="${100 + d * 100}" cy="${y}" r="${i % 2 ? 7 : 10}" class="${i % 2 ? 'fill-soft' : 'fill-accent'}"/>`).join('')}`;
  };
  return svg(520, 140, row(40, '直八分', .5) + row(100, '摇摆', 2 / 3), '直八分和摇摆八分');
}

/** 12 小节布鲁斯 */
function blues({ key = 'A', chords = { I: 'A7', IV: 'D7', V: 'E7' } }) {
  const form = ['I', 'I', 'I', 'I', 'IV', 'IV', 'I', 'I', 'V', 'IV', 'I', 'V'];
  return `<div class="fig-blues" aria-label="${key} 调 12 小节布鲁斯">${form.map((degree, i) =>
    `<span class="deg-${degree}"><b>${degree}</b><small>${chords[degree]}</small><i>${i + 1}</i></span>`).join('')}</div>`;
}

/** 卡片墙：时间线、地域风格等 */
function cards({ items, timeline }) {
  return `<div class="fig-cards ${timeline ? 'timeline' : ''}">${items.map(([head, title, sub]) =>
    `<div><span class="fig-head">${head}</span><strong>${title}</strong>${sub ? `<small>${sub}</small>` : ''}</div>`).join('')}</div>`;
}

/** 左手击弦 / 勾弦 / 滑音 */
function legato({ kind = 'H' }) {
  const fret = i => 60 + i * 90;
  const frets = Array.from({ length: 5 }, (_, i) => `<line x1="${fret(i)}" x2="${fret(i)}" y1="30" y2="100" class="stroke-soft"/>`).join('');
  const strings = [45, 65, 85].map(y => `<line x1="40" x2="480" y1="${y}" y2="${y}" class="stroke-soft"/>`).join('');
  const from = kind === 'P' ? 3 : 1;
  const to = kind === 'P' ? 1 : 3;
  const arc = kind === 'S'
    ? `<line x1="${fret(from) - 45}" x2="${fret(to) - 45}" y1="65" y2="65" class="stroke-accent" stroke-width="4" marker-end="url(#arrow)"/>`
    : `<path d="M ${fret(from) - 45} 52 Q ${(fret(from) + fret(to)) / 2 - 45} ${kind === 'P' ? 10 : 10} ${fret(to) - 45} 52" class="stroke-accent" fill="none" stroke-width="3" marker-end="url(#arrow)"/>`;
  const label = { H: '击弦：右手只拨第一个音，左手手指「砸」出第二个', P: '勾弦：左手手指往下「勾」一下弦，带出低一点的音', S: '滑音：按住不放，沿着弦滑到新的品' }[kind];
  return svg(520, 150, `<defs><marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" style="fill:var(--accent)"/></marker></defs>
    ${frets}${strings}<circle cx="${fret(from) - 45}" cy="65" r="13" class="fill-accent"/>${t(fret(from) - 45, 70, from + 4, 'on-fill', 14)}
    <circle cx="${fret(to) - 45}" cy="65" r="13" class="${kind === 'S' ? 'fill-accent' : 'fill-soft'}"/>${t(fret(to) - 45, 70, to + 4, 'on-fill', 14)}
    ${arc}${t((fret(from) + fret(to)) / 2 - 45, 28, kind, 'accent', 18)}${t(260, 140, label, 'muted', 13)}`, label);
}

/** 右手止音：掌根贴在琴桥 / 切音：扫完马上用手掌压弦 */
function palm({ kind = 'mute' }) {
  const strings = Array.from({ length: 6 }, (_, i) => `<line x1="20" x2="430" y1="${30 + i * 14}" y2="${30 + i * 14}" class="stroke-soft"/>`).join('');
  const bridge = `<rect x="430" y="20" width="22" height="92" rx="4" class="fill-soft"/>${t(441, 130, '琴桥', 'muted', 12)}`;
  if (kind === 'mute') {
    return svg(520, 150, `${strings}${bridge}<ellipse cx="415" cy="66" rx="34" ry="52" class="palm"/>
      ${t(330, 135, '掌根轻贴琴桥前的弦 → 声音变「噗噗」', 'muted', 13)}${t(415, 70, '手掌', 'on-fill', 14)}`, '掌根止音');
  }
  return svg(520, 150, `${strings}${bridge}
    <path d="M 120 18 L 120 112" class="stroke-accent" stroke-width="6" marker-end="url(#a2)"/>
    <defs><marker id="a2" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" style="fill:var(--accent)"/></marker></defs>
    ${t(120, 135, '① 扫响', 'muted', 13)}<ellipse cx="270" cy="66" rx="40" ry="52" class="palm"/>${t(270, 70, '啪', 'on-fill', 22)}
    ${t(270, 135, '② 手掌外侧马上压住所有弦', 'muted', 13)}`, '切音');
}

/** 八度：弦长减半，音高翻倍 */
function octave() {
  return svg(520, 140, `<line x1="30" x2="490" y1="40" y2="40" class="stroke-accent" stroke-width="3"/>${t(260, 25, '整根弦：A 110 Hz', 'muted', 13)}
    <line x1="30" x2="260" y1="95" y2="95" class="stroke-accent" stroke-width="3"/><line x1="260" x2="490" y1="95" y2="95" class="stroke-soft" stroke-dasharray="6 6"/>
    <circle cx="260" cy="95" r="7" class="fill-accent"/>${t(145, 80, '一半：A 220 Hz', 'muted', 13)}${t(375, 80, '第 12 品正好在中间', 'muted', 13)}
    ${t(260, 130, '所有乐器通用：频率翻倍 = 高八度，一个八度分 12 个半音', 'accent', 13)}`, '八度');
}

/** 力度曲线：感情的起伏 */
function dynamics({ points = [[0, .2, '主歌 · 轻'], [.35, .35, ''], [.55, .75, '副歌 · 满'], [.75, .9, '高潮'], [1, .25, '尾声 · 收']] }) {
  const x = p => 40 + p * 440;
  const y = v => 110 - v * 85;
  const d = points.map(([p, v], i) => `${i ? 'L' : 'M'} ${x(p)} ${y(v)}`).join(' ');
  return svg(520, 140, `<path d="${d}" class="stroke-accent" fill="none" stroke-width="4" stroke-linejoin="round"/>
    ${points.map(([p, v, label]) => `<circle cx="${x(p)}" cy="${y(v)}" r="6" class="fill-accent"/>${label ? t(x(p), y(v) - 12, label, 'muted', 12) : ''}`).join('')}
    <line x1="40" x2="480" y1="118" y2="118" class="stroke-soft"/>${t(260, 136, '时间 →　　力度越高越响、越密', 'muted', 12)}`, '力度起伏');
}

/** 一问一答（call and response） */
function callResponse() {
  const block = (x, y, w, label, cls) => `<rect x="${x}" y="${y}" width="${w}" height="34" rx="8" class="${cls}"/>${t(x + w / 2, y + 22, label, cls === 'fill-accent' ? 'on-fill' : '', 13)}`;
  return svg(520, 120, `${t(40, 42, '唱', 'muted', 14)}${t(40, 92, '琴', 'muted', 14)}
    ${block(70, 20, 150, '问：一句歌', 'fill-accent')}${block(320, 20, 150, '问：又一句', 'fill-accent')}
    ${block(220, 70, 95, '答', 'fill-soft')}${block(470, 70, 40, '答', 'fill-soft')}`, '一问一答');
}

/** 和弦分解：拇指 P 弹低音，i m a 弹高音，标出顺序 */
function arpeggio({ order = ['P', 'i', 'm', 'a', 'm', 'i'], strings = [5, 3, 2, 1, 2, 3] }) {
  const y = s => 22 + (s - 1) * 18;
  const lines = Array.from({ length: 6 }, (_, i) => `<line x1="40" x2="500" y1="${y(i + 1)}" y2="${y(i + 1)}" class="stroke-soft"/>${t(24, y(i + 1) + 4, i + 1, 'muted', 11)}`).join('');
  const step = 440 / order.length;
  return svg(520, 150, lines + order.map((finger, i) => {
    const x = 70 + step * i;
    return `<circle cx="${x}" cy="${y(strings[i])}" r="12" class="${finger === 'P' ? 'fill-accent' : 'fill-soft'}"/>${t(x, y(strings[i]) + 5, finger, 'on-fill', 13)}${t(x, 142, i + 1, 'muted', 11)}`;
  }).join(''), '分解顺序');
}

/** 和弦按法：手指立起、指尖贴品丝 */
function grip() {
  return svg(520, 150, `<rect x="40" y="96" width="440" height="16" rx="4" class="fill-soft"/>${t(260, 134, '指板', 'muted', 12)}
    <line x1="200" x2="200" y1="80" y2="112" class="stroke-accent" stroke-width="4"/><line x1="330" x2="330" y1="80" y2="112" class="stroke-accent" stroke-width="4"/>
    ${t(200, 76, '品丝', 'muted', 11)}${t(330, 76, '品丝', 'muted', 11)}
    <path d="M 310 92 C 300 40, 250 20, 190 30 C 150 36, 120 50, 90 60" class="finger" fill="none" stroke-width="22" stroke-linecap="round"/>
    <circle cx="312" cy="92" r="5" class="fill-accent"/>${t(410, 60, '指尖垂直往下按', 'accent', 13)}${t(410, 80, '贴近品丝、不压在上面', 'muted', 12)}
    ${t(110, 30, '指关节拱起', 'muted', 12)}`, '和弦按法');
}

/** 两个和弦之间的共同指：锚 */
function anchor({ from = 'C', to = 'Am', note = '1、2 指不动，只挪 3 指' }) {
  return `<div class="fig-anchor"><div>${chordDiagram(from, true)}</div><span class="fig-arrow">→</span><div>${chordDiagram(to, true)}</div><p>${note}</p></div>`;
}

/** 泛音位置：圆点画在第 5、7、12 品的金属品丝正上方 */
export function harmonicDiagram() {
  const fretX = fret => 28 + 470 * (1 - 2 ** (-fret / 12)) / .5;
  return `<svg class="harmonic-diagram" viewBox="0 0 520 88" role="img" aria-label="在第 5、7、12 品的金属品丝正上方轻触">
    <line x1="28" x2="498" y1="44" y2="44"/>
    ${Array.from({ length: 12 }, (_, i) => `<line x1="${fretX(i + 1)}" x2="${fretX(i + 1)}" y1="25" y2="60"/>`).join('')}
    ${[5, 7, 12].map(fret => `<circle cx="${fretX(fret)}" cy="44" r="7"/><text x="${fretX(fret)}" y="79">${fret} 品</text>`).join('')}
  </svg>`;
}
const harmonic = () => harmonicDiagram();

const FIGURES = { harmonic, beats, strum, pattern, swing, blues, cards, legato, palm, octave, dynamics, callResponse, arpeggio, grip, anchor };

export function figure(spec) {
  if (!spec) return '';
  const draw = FIGURES[spec.type];
  return draw ? `<figure class="study-fig">${draw(spec)}${spec.caption ? `<figcaption>${spec.caption}</figcaption>` : ''}</figure>` : '';
}

export const FIGURE_TYPES = Object.keys(FIGURES);
