// 导入「有谱么」(yopu.co) 等使用 Nier 渲染器的六线谱：
// 1. 从网页 HTML 里拿出每一行谱的 SVG，按小节线切小节；
// 2. 从符杆、符尾、附点、品格数字和和弦图解码出每个音的时值与音高。
// 原来是 scripts/*.py，现在改成 JS，浏览器和 Node 都能跑。
import { parseXml, serialize, walk } from './xml.js';

const OPEN = [64, 59, 55, 50, 45, 40];
const TIED = '#646464'; // 延音线后面的音：谱面画成灰色，不重新拨弦
const BARLINE = 50.91; // 标准缩放下小节线高度（弦距 10）
const KEEP = new Set(['class', 'x', 'y', 'width', 'height', 'fill', 'stroke', 'stroke-width', 'd', 'text-anchor', 'dominant-baseline', 'style']);
const GLYPHS = { '': '×', '': 'TAB', '': '3', '': '4', '': '𝄾', '': '𝄽', '': '♯' };
const num = value => Number.parseFloat(value);
const numbers = d => (d.match(/-?\d+(?:\.\d+)?(?:e-?\d+)?/gi) ?? []).map(Number);
const rects = node => node.children.filter(child => child.tag === 'rect');

/** 小节线：细长、高度约 5 个弦距、数量最多的那种 rect */
function barlineHeight(svg) {
  const counts = new Map();
  for (const rect of rects(svg)) {
    const h = num(rect.attrs.height);
    if (num(rect.attrs.width) < 3 && h > 30 && h < 80) counts.set(h.toFixed(2), (counts.get(h.toFixed(2)) ?? 0) + 1);
  }
  const best = [...counts].sort((a, b) => b[1] - a[1])[0];
  return best ? Number(best[0]) : null;
}

/** 按比例缩放所有几何数值，统一到标准缩放，后面的常数才能通用 */
function rescale(svg, k) {
  if (Math.abs(k - 1) < 1e-6) return;
  const scale = value => String(Math.round(num(value) * k * 10000) / 10000);
  for (const node of walk(svg)) {
    for (const key of ['x', 'y', 'width', 'height']) if (node.attrs[key] !== undefined && !String(node.attrs[key]).endsWith('%')) node.attrs[key] = scale(node.attrs[key]);
    if (node.attrs['stroke-width']) node.attrs['stroke-width'] = scale(node.attrs['stroke-width']);
    if (node.attrs.d) node.attrs.d = node.attrs.d.replace(/-?\d+(?:\.\d+)?(?:e-?\d+)?/gi, n => String(Math.round(Number(n) * k * 10000) / 10000));
    if (node.attrs.style) node.attrs.style = node.attrs.style.replace(/([\d.]+)px/g, (_, n) => `${Math.round(Number(n) * k * 1000) / 1000}px`);
  }
}

function clean(node) {
  for (const key of Object.keys(node.attrs)) {
    if (!KEEP.has(key) || /url\s*\(|@|\\\\/i.test(node.attrs[key])) delete node.attrs[key];
  }
  node.text = [...(node.text ?? '')].map(char => GLYPHS[char] ?? char).join('');
  node.children = node.children.filter(child => ['g', 'rect', 'text', 'path'].includes(child.tag));
  for (const child of node.children) clean(child);
}

/** 从网页 HTML（或若干 <svg>）提取谱行与小节 */
export function importSystems(html) {
  const systems = [];
  const bars = [];
  for (const raw of html.match(/<svg\b[^>]*>[\s\S]*?<\/svg>/g) ?? []) {
    const svg = parseXml(raw);
    if (svg.tag !== 'svg' || !(num(svg.attrs.height) > 0) || String(svg.attrs.width).endsWith('%')) continue;
    const h = barlineHeight(svg);
    if (!h) continue;
    rescale(svg, BARLINE / h);
    const width = num(svg.attrs.width);
    const height = num(svg.attrs.height);
    const lines = rects(svg).filter(rect => { const v = num(rect.attrs.height); return v >= 48 && v <= 54; });
    const boundaries = [...new Set(lines.map(rect => num(rect.attrs.x)))].sort((a, b) => a - b);
    if (!boundaries.length) continue;
    const top = Math.min(...lines.map(rect => num(rect.attrs.y)));
    clean(svg);
    svg.attrs.viewBox = `0 0 ${+width.toFixed(3)} ${+height.toFixed(3)}`;
    const name = `system-${String(systems.length + 1).padStart(2, '0')}.svg`;
    systems.push({ name, svg: serialize(svg).replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'), top, width, height });
    const starts = [0, ...boundaries];
    for (let i = 1; i < starts.length; i++) {
      const left = starts[i - 1];
      const right = starts[i];
      if (right - left < 8) continue; // 双小节线
      bars.push([name, round(left), round(right + 1), width, round(height), round(top - 4), []]);
    }
  }
  return { systems, bars };
}

const round = value => Math.round(value * 100) / 100;

function chordShape(group) {
  const grid = rects(group).filter(rect => num(rect.attrs.height) > 20);
  const left = num(grid[0].attrs.x);
  const top = num(grid[0].attrs.y);
  const gap = num(grid[1].attrs.x) - left;
  const frets = [0, 0, 0, 0, 0, 0];
  for (const node of walk(group)) {
    if (node.tag === 'text' && node.text === '×') frets[5 - Math.round((num(node.attrs.x) - left) / gap)] = null;
  }
  for (const node of group.children.filter(child => child.tag === 'path')) {
    const [x, y] = numbers(node.attrs.d);
    frets[5 - Math.round((x + 2.2727 - left) / gap)] = Math.floor((y - top) / (gap * 7 / 6)) + 1;
  }
  return frets;
}

/** 解码一行谱：返回 [{x, duration, notes}] */
export function decodeSystem(svg, top, { compactTab = false, guistudy = false } = {}) {
  const tuplets = [];
  const stems = []; const beams = []; const dots = []; const marks = []; const chords = []; const flags = [];
  for (const node of svg.children) {
    const d = (node.attrs.d ?? '').trim();
    const v = numbers(d);
    const stemHeight = y => guistudy ? y > top + 58 && y < top + 88
      : Math.abs(y - top - 69.09) < 0.1 || Math.abs(y - top - 64.55) < 0.1;
    if (v.length === 4 && d.startsWith('M') && v[0] === v[2] && (guistudy ? stemHeight(v[1]) && v[3] >= top && v[3] < top + 58 : Math.abs(v[1] - top - 69.09) < 0.1 || (Math.abs(v[1] - top - 64.55) < 0.1 && v[3] <= top + (compactTab ? 58 : 57)))) stems.push(v[0]);
    if (v.length === 8 && /z$/i.test(d) && v[1] === v[3] && Math.abs(v[1] - v[5] - 0.909) < 0.01 && top + 58 < v[1] && v[1] < top + (guistudy ? 88 : 70)) beams.push([v[0], round(v[1]), v[2]]);
    if (v.length === 8 && d.includes('C') && stemHeight(v[1])) flags.push(v[0]);
    const group = node.attrs.class ?? '';
    if (group.startsWith('chord-')) {
      const label = node.children.find(child => child.tag === 'text');
      try { chords.push([num(label.attrs.x) - 7.5, chordShape(node)]); } catch { /* 不完整的和弦图 */ }
    }
    if (!/^b\d+$/.test(group)) continue;
    for (const child of node.children.filter(item => item.tag === 'path')) {
      const path = child.attrs.d;
      const a = numbers(path);
      if (path.includes('A1 1') && Math.abs(a[1] - top - 64.55) < 0.1) dots.push(a[0]);
      else if (a.length === 8 && (path.match(/M/g) ?? []).length === 2) {
        const string = Math.round(((a[1] + a[3]) / 2 - top) / 10);
        if (string >= 0 && string < 6) marks.push([(a[0] + a[2]) / 2, string, null, child.attrs.stroke === TIED]);
      } else if (a.length === 4 && (path.match(/L/g) ?? []).length === 1 && a[0] === a[2] && Math.abs(a[1] - a[3]) >= 6) {
        for (let string = 0; string < 6; string++) {
          if (Math.min(a[1], a[3]) <= top + string * 10 && top + string * 10 <= Math.max(a[1], a[3])) marks.push([a[0], string, null, child.attrs.stroke === TIED]);
        }
      }
    }
  }
  const rests = [];
  const arcs = [];
  const letRings = [];
  for (const node of walk(svg)) {
    // 连线（击弦 / 勾弦 / 滑音）：画在两个音之间、谱线上方的弧
    if (node.tag === 'path' && (node.attrs.d ?? '').includes('Q')) {
      const a = numbers(node.attrs.d);
      arcs.push({ end: a[4], string: Math.round((a[1] + 5.4 - top) / 10) });
    }
    if (node.tag === 'text' && node.text === 'let ring') letRings.push(num(node.attrs.x));
    if (node.tag !== 'text') continue;
    const x = num(node.attrs.x); const y = num(node.attrs.y);
    const string = Math.round((y - top) / 10);
    if (compactTab && node.text === "" && string === 2) rests.push({ x, duration: .25, notes: [] });
    if (/^\d+$/.test(node.text ?? '') && string >= 0 && string < 6 && Math.abs(y - top - string * 10) < 0.1) marks.push([x, string, Number(node.text), node.attrs.fill === TIED]);
  }
  // 三连音括号：以谱面实际括号定位，不能把整小节按比例挤压。
  for (const label of svg.children.filter(node => node.tag === 'text' && node.text === '3' && num(node.attrs.y) > top + 70)) {
    const x = num(label.attrs.x), y = num(label.attrs.y);
    const brackets = svg.children.filter(node => node.tag === 'path').map(node => numbers(node.attrs.d ?? ''))
      .filter(v => v.length === 6 && Math.abs(v[3] - y) < 1);
    const left = brackets.filter(v => v[0] < x && v[0] === v[2] && v[1] < v[3]).sort((a,b) => b[0]-a[0])[0];
    const right = brackets.filter(v => v[0] > x && v[2] === v[4] && v[5] < v[3]).sort((a,b) => a[0]-b[0])[0];
    if (left && right) tuplets.push([left[0], right[2]]);
  }
  chords.sort((a, b) => a[0] - b[0]);
  const result = [...stems].sort((a, b) => a - b).map(x => {
    const levels = new Set(beams.filter(([left, , right]) => left - 0.01 <= x && x <= right + 0.01).map(([, y]) => y));
    const flagCount = flags.filter(f => f === x).length;
    const dotted = dots.some(dot => dot - x > 0 && dot - x < 4);
    const duration = 2 ** -Math.max(levels.size, flagCount) * (dotted ? 1.5 : 1) * (tuplets.some(([a,b]) => x >= a - 0.01 && x <= b + 0.01) ? 2/3 : 1);
    const frets = [...chords].reverse().find(([change]) => change <= x + 0.1)?.[1] ?? [null, null, null, null, null, null];
    const played = new Map();
    const ties = [];
    for (const [mark, string, explicit, tied] of marks) {
      if (x - mark >= -0.1 && x - mark <= (compactTab || guistudy ? 6.7 : 3.5)) {
        const fret = explicit ?? frets[string];
        if (fret === null || fret === undefined) continue;
        if (tied) ties.push(OPEN[string] + fret);
        else played.set(string, fret);
      }
    }
    const notes = [...played].sort((a, b) => b[0] - a[0]).map(([string, fret]) => OPEN[string] + fret);
    const legato = arcs.filter(arc => Math.abs(arc.end - x) < .5 && played.has(arc.string)).map(arc => OPEN[arc.string] + played.get(arc.string));
    return { x, duration, notes, ties, legato, ...(compactTab ? { frets: Array.from({ length: 6 }, (_, i) => played.get(i) ?? null) } : {}) };
  });
  result.push(...rests);
  result.sort((a, b) => a.x - b.x);
  result.marks = marks.map(([x]) => x);
  result.letRings = letRings;
  return result;
}

/** 这个音在小节内的 let ring 标记之后 */
export function underLetRing(system, left, right, x) {
  return system.letRings.some(mark => mark >= left - 1 && mark < right && x >= mark - 2);
}

/** 把最近一个含这个音的事件延长到 end：延音线不发声，只让前一个音响得更久 */
export function extendTie(events, midi, end) {
  const source = events.findLast(event => event.notes.includes(midi));
  if (source) source.duration = Math.max(source.duration, Math.round((end - source.at) * 1e4) / 1e4);
}

/** 整首：按小节排好时间。返回 { events, warnings } */
export function decodeScore(systems, bars, meter = 4, options) {
  const decoded = new Map();
  const warnings = [];
  const events = [];
  bars.forEach(([name, left, right], index) => {
    if (!decoded.has(name)) {
      const system = systems.find(item => item.name === name);
      decoded.set(name, decodeSystem(parseXml(system.svg), system.top, options));
    }
    const system = decoded.get(name);
    const notes = system.filter(note => note.x >= left && note.x < right);
    const span = notes.reduce((sum, note) => sum + note.duration, 0);
    const hasMarks = system.marks.some(x => x >= left && x < right);
    // 空小节、没有任何品格数字、前一小节有音：多半是「%」反复上一小节
    if (!notes.length && !hasMarks && index > 0 && index < bars.length - 1) {
      const previous = events.filter(event => event.at >= (index - 1) * meter && event.at < index * meter);
      if (previous.length) {
        for (const event of previous) events.push({ ...event, at: event.at + meter, repeat: true });
        return;
      }
    }
    if (!(span > 0 && span <= meter + 1e-6)) warnings.push(`第 ${index + 1} 小节时值 ${span}`);
    // 小节总时值超出拍号时按比例压缩（多半是三连音），保证后面的小节不错位
    const k = span > meter ? meter / span : 1;
    let at = index * meter + (index === 0 && span < meter ? meter - span : 0);
    for (const note of notes) {
      for (const midi of note.ties ?? []) extendTie(events, midi, at + note.duration * k);
      if (note.notes.length) events.push({ at, duration: note.duration * k, notes: note.notes, x: round(note.x), ...(note.frets ? { frets: note.frets } : {}), ...(note.legato?.length ? { legato: note.legato } : {}), ...(underLetRing(system, left, right, note.x) ? { letRing: true } : {}) });
      at += note.duration * k;
    }
  });
  return { events, warnings };
}

/** 从拍号字形猜拍号（第一行谱里的 3 或 4） */
export function guessMeter(html) {
  const head = html.slice(0, 200_000);
  if (head.includes('') && !head.includes('')) return 3;
  return 4;
}
