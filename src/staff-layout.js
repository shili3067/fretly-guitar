// 五线谱排版：把「实际发声的音 + 时值」排成谱面上的位置。纯计算，不碰 DOM，方便测试。
// 吉他谱用高音谱号，记谱比实际发声高一个八度（谱号下面的小 8），所以这里统一 +12 再排。
// 卡片上写成 visual: { staff: { sig: 升号数（降号为负）, time: '4/4', notes } }。
// notes 里每一项：[midi 或 null（休止）, 时值, 写法?] 或 '|'（小节线）。时值 'w' 'h' 'q' 'e'，后面加 '.' 是附点。
const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const NATURAL = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const SHARP_NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
const FLAT_NAMES = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
const KEY_SHARPS = ['F', 'C', 'G', 'D', 'A', 'E', 'B'];
const KEY_FLATS = ['B', 'E', 'A', 'D', 'G', 'C', 'F'];
// 调号里每个升降号画在哪个位置（以第一线 E4 为 30，往上一格 +1）
const SHARP_STEPS = { F: 38, C: 35, G: 39, D: 36, A: 33, E: 37, B: 34 };
const FLAT_STEPS = { B: 34, E: 37, A: 33, D: 36, G: 32, C: 35, F: 31 };
export const BEATS = { w: 4, h: 2, q: 1, e: .5 };
export const beatsOf = dur => BEATS[dur[0]] * (dur.endsWith('.') ? 1.5 : 1);

export const WRITTEN_OFFSET = 12;
const BOTTOM = 30; // 第一线 E4
export const LINE_GAP = 10;
export const TOP = 40; // 第五线的 y
export const yOf = step => TOP + 4 * LINE_GAP - (step - BOTTOM) * (LINE_GAP / 2);

/** 一个音的写法：字母、升降、在谱上的位置（第一线 E4 = 30） */
export function spell(midi, key = 0, name) {
  const written = midi + WRITTEN_OFFSET;
  const label = name ?? (key < 0 ? FLAT_NAMES : SHARP_NAMES)[written % 12];
  const letter = label[0];
  const acc = label.slice(1);
  const natural = written - (acc === '♯' ? 1 : acc === '♭' ? -1 : 0);
  const octave = Math.floor((natural - NATURAL[letter]) / 12) - 1;
  return { letter, acc, step: octave * 7 + LETTERS.indexOf(letter), name: label };
}

const keyAcc = (letter, key) => key > 0 && KEY_SHARPS.slice(0, key).includes(letter) ? '♯' : key < 0 && KEY_FLATS.slice(0, -key).includes(letter) ? '♭' : '';

/** 排版结果：每个元素的 x、要不要加线、临时记号、符干方向 */
export function layoutStaff({ key = 0, time, notes }) {
  const keySig = (key > 0 ? KEY_SHARPS.slice(0, key).map(l => ({ glyph: '♯', step: SHARP_STEPS[l] })) : KEY_FLATS.slice(0, -key).map(l => ({ glyph: '♭', step: FLAT_STEPS[l] })))
    .map((mark, i) => ({ ...mark, x: 58 + i * 11 }));
  let x = 62 + keySig.length * 11 + (time ? 30 : 6);
  const timeX = 62 + keySig.length * 11 + 8;
  const items = [];
  let sounding = 0;
  for (const entry of notes) {
    if (entry === '|') { items.push({ kind: 'bar', x: x - 8 }); x += 14; continue; }
    const [midi, dur, name] = entry;
    if (midi == null) { items.push({ kind: 'rest', dur, x }); x += 34 + beatsOf(dur) * 4; continue; }
    const { letter, acc, step } = spell(midi, key, name);
    const expected = keyAcc(letter, key);
    const accidental = acc === expected ? null : acc || '♮';
    if (accidental) x += 12;
    const ledgers = [];
    for (let s = 28; s >= step; s -= 2) ledgers.push(s);
    for (let s = 40; s <= step; s += 2) ledgers.push(s);
    items.push({ kind: 'note', index: sounding++, midi, dur, x, step, accidental, ledgers, up: step < 34 });
    x += 34 + beatsOf(dur) * 4;
  }
  return { keySig, time, timeX, items, width: x + 10, height: TOP + 4 * LINE_GAP + 60 };
}

/** 照着谱生成示范音：音高、拍点、长度都从谱上算，图和声音天然一致 */
export function staffSound(notes) {
  const sound = { notes: [], beats: [], lengths: [] };
  let at = 0;
  for (const entry of notes) {
    if (entry === '|') continue;
    const [midi, dur] = entry;
    const beats = beatsOf(dur);
    if (midi != null) { sound.notes.push([midi]); sound.beats.push(at); sound.lengths.push(beats * .9); }
    at += beats;
  }
  return sound;
}
export const staffNoteCount = staff => staff.notes.filter(entry => entry !== '|' && entry[0] != null).length;
