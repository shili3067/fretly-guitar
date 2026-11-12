import { chords } from './lessons.js';

const line = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
const text = (x, y, value, css = '') => `<text x="${x}" y="${y}" class="${css}">${value}</text>`;
const svg = (width, height, content, label, cls = '') => `<svg ${cls ? `class="${cls}" ` : ''}viewBox="0 0 ${width} ${height}" role="img" aria-label="${label}">${content}</svg>`;
const sequence = (size, fn) => Array.from({ length: size }, (_, index) => fn(index)).join('');
const circle = (x, y, active) => `<circle cx="${x}" cy="${y}" r="12" class="${active ? 'active' : 'inactive'}"/>`;

function fingerState(events, current) {
  const pressed = new Map();
  let released = [];
  for (const event of events) {
    const samePosition = [...pressed.values()].filter(note =>
      note.string === event.string && note.fret < event.fret && note.finger !== event.finger);
    released = [...pressed.values()].filter(note => !samePosition.includes(note) &&
      (note.string !== event.string || note.fret !== event.fret || note.finger !== event.finger));
    pressed.clear();
    for (const note of samePosition) pressed.set(note.finger, note);
    pressed.set(event.finger, event);
    if (event === current) return { held: samePosition, released };
  }
}

function fretboard(events, current, hint, beat) {
  if (hint === 2) return `<div class="prompt">${current.string} 弦 · ${current.fret} 品</div>`;
  // 只画 6 个品；练习落在高把位（比如五声音阶第 5 品把位）时，窗口整体往上挪
  const top = Math.max(...events.map(event => event.fret));
  const base = top > 6 ? Math.min(...events.map(event => event.fret)) - 1 : 0;
  const grid = sequence(6, i => line(45, 30 + i * 23, 574, 30 + i * 23) + text(20, 34 + i * 23, i + 1))
    + sequence(7, i => line(45 + i * 88, 30, 45 + i * 88, 145))
    + sequence(6, i => text(89 + i * 88, 173, base + i + 1));
  const mark = (event, state) => {
    const x = (event.fret - base) * 88 + 1;
    const y = 7 + event.string * 23;
    return `<circle cx="${x}" cy="${y}" r="12" class="finger-${state}"/>`
      + text(x, y + 4, state === 'release' ? '×' : event.finger, state === 'strike' ? 'ink' : 'finger-number');
  };
  const { held, released } = fingerState(events, current);
  const releaseNow = beat - current.at < current.duration / 2 ? released : [];
  const marks = hint === 0 ? held.map(event => mark(event, 'hold')).join('')
    + releaseNow.map(event => mark(event, 'release')).join('') : '';
  const cue = hint === 0 ? `<div class="finger-legend"><span>● 落指并拨弦</span><span>◉ 继续按住</span><span>× 松开</span></div>` : '';
  const strike = hint === 0 ? mark(current, 'strike') : circle((current.fret - base) * 88 + 1, 7 + current.string * 23, true);
  return svg(600, 190, grid + marks + strike, `${current.string}弦 ${current.fret}品，${current.finger}指`) + cue;
}

export function pickStrokeDiagram(string, stroke, progress = 0) {
  const down = stroke === '↓';
  const name = down ? '下拨' : '上拨';
  const row = 21 + (6 - string) * 18;
  const direction = down ? 1 : -1;
  const pickY = row + direction * (-12 + 24 * progress);
  const start = row - direction * 13;
  const end = row + direction * 13;
  return svg(224, 132, sequence(6, i => {
    const y = 21 + i * 18;
    const active = 6 - i === string;
    return `<line class="${active ? 'pick-string-active' : 'pick-string'}" x1="36" y1="${y}" x2="193" y2="${y}"/>`
      + text(20, y + 4, 6 - i, active ? 'pick-string-number' : '');
  }) + `<g class="pick-direction ${down ? 'pick-down' : 'pick-up'}">
    <path class="pick-path" d="M178 ${start} V${end} m-4 ${-direction * 5} 4 ${direction * 5} 4 ${-direction * 5}"/>
    <g transform="translate(112 ${pickY}) rotate(${down ? -12 : 168})">
      <path class="pick-body" d="M-13 -9 Q0 -15 13 -9 Q15 -5 10 3 L3 12 Q0 15 -3 12 L-10 3 Q-15 -5 -13 -9Z"/>
      <path class="pick-grip" d="M-6 -6 H6 M-5 -2 H5"/>
    </g></g>`, `第 ${string} 弦${name}示意`);
}

function pickCue(events, current, beat, hint) {
  const down = current.stroke === '↓';
  const name = down ? '下拨' : '上拨';
  const next = events[(events.indexOf(current) + 1) % events.length];
  const phase = Math.min(1, (beat - current.at) / (current.duration * .7));
  return `<section class="pick-cue ${down ? 'pick-down' : 'pick-up'}">
    <div class="pick-cue-label"><small>右手 · 当前拨弦</small><strong>${name}</strong><span>第 ${current.string} 弦</span></div>
    ${pickStrokeDiagram(current.string, current.stroke, phase)}
    ${hint === 0 ? `<div class="pick-next"><small>下一拨</small><b>${next.stroke === '↓' ? '下拨' : '上拨'}</b><span>第 ${next.string} 弦</span></div>` : ''}
  </section>`;
}

export function rhythmStrike(events, beat) {
  const division = events[0].subdivision;
  const event = events[Math.floor(beat * division)];
  return event?.arrow && event.arrow !== '·' ? event : null;
}

export function chordDiagram(name, showFingers) {
  const { frets, fingers, start, barre } = chords[name];
  const yForFret = fret => 56 + (fret - start) * 25;
  const barY = barre && yForFret(barre.fret);
  return svg(184, 157, '<rect class="chord-paper" width="184" height="157" rx="10"/>' + text(92, 18, name, 'accent')
    + sequence(6, i => `<g data-string="${5 - i}">${line(30 + i * 24, 44, 30 + i * 24, 144)}</g>`)
    + sequence(5, i => line(30, 44 + i * 25, 150, 44 + i * 25))
    + text(13, 60, start)
    + (barre ? `<rect class="barre-shape" x="${150 - (barre.strings - 1) * 24 - 10}" y="${barY - 10}" width="${(barre.strings - 1) * 24 + 20}" height="20" rx="10"/>` : '')
    + frets.map((fret, i) => {
      const x = 150 - i * 24;
      const y = yForFret(fret);
      const mark = fret <= 0 ? text(x, 37, fret === 0 ? '○' : '×')
        : barre && fret === barre.fret ? (showFingers ? text(x, y + 4, '1', 'ink') : '')
          : circle(x, y, true) + (showFingers ? text(x, y + 4, fingers[i], 'ink') : '');
      return `<g data-string="${i}">${mark}</g>`;
    }).join(''), name + ' 和弦', 'chord-sheet');
}

export function tab(events, beat, hint) {
  const bar = Math.max(0, Math.floor(beat / 4));
  const position = Math.max(0, beat) % 4;
  const slice = events.filter(event => Math.floor(event.at / 4) === bar);
  const grid = sequence(6, i => line(48, 45 + i * 19, 572, 45 + i * 19) + text(23, 49 + i * 19, ['e', 'B', 'G', 'D', 'A', 'E'][i]));
  return svg(600, 177, grid + `<rect class="playhead" x="${55 + position * 126}" y="27" width="2" height="128"/>`
    + sequence(4, i => text(67 + i * 126, 24, i + 1))
    + slice.map(event => {
      const x = 67 + (event.at % 4) * 126;
      const y = 49 + (event.string - 1) * 19;
      return `<rect class="tabbg" x="${x - 9}" y="${y - 14}" width="18" height="18" rx="3"/>`
        + text(x, y, event.fret, position >= event.at % 4 && position < event.at % 4 + event.duration ? 'accent' : '')
        + (hint === 0 ? text(x, 171, event.finger || '空弦') : '');
    }).join(''), '第 ' + (bar + 1) + ' 小节六线谱')
    + (hint === 0 ? '<div class="finger-key">左手指法 · 1 食指　2 中指　3 无名指　4 小指</div>' : '');
}

function rhythmGrid(events, beat, hint) {
    const division = events[0].subdivision;
    const spoken = events.some(event => event.syllable);
    const slots = Math.min(events.length, division * 4);
    return `<div class="rhythm ${spoken ? 'spoken-rhythm' : ''}" style="--slots:${slots}">${sequence(slots, i => {
    const event = events[i];
    const active = hint < 2 && rhythmStrike(events, beat) === event;
    const shown = hint === 0 || (hint === 1 && active);
    const raw = shown ? event?.arrow : '';
    const arrow = raw === '低2' ? '低′' : raw;
    const label = { '↓': '下扫', '↑': '上扫', '×': '闷扫', '低': '低音', '低′': '次低音', '1': '1 弦', '2': '2 弦', '3': '3 弦' }[arrow] ?? '';
    const count = i % division ? (division === 2 ? '&amp;' : ['','e','&amp;','a'][i % division]) : i / division + 1;
    const stress = event?.accent === true ? 'strong' : event?.accent === false ? 'weak' : '';
    return `<div class="rhythm-slot ${active ? 'lit' : ''} ${arrow === '·' ? 'empty-stroke' : ''} ${shown ? stress : ''}">
      ${spoken ? `<b class="rhythm-syllable">${shown ? event.syllable || '' : ''}</b>` : ''}
      <i class="accent-mark" aria-hidden="true">${shown && stress === 'strong' ? '&gt;' : ''}</i>
      <strong class="${arrow === '↑' ? 'upstroke' : ''}">${arrow || ' '}</strong><small>${count}</small>
      ${division === 2 && label ? `<span class="stroke-label">${label}</span>` : ''}
    </div>`;
  })}</div>`;
  }

export function renderExercise(kind, events, beat, hint) {
  if (beat < 0) return `<div class="prompt">预备 <strong>${Math.floor(beat) + 5}</strong></div>`;
  const current = events.find(event => beat >= event.at && beat < event.at + event.duration);
  if (hint === 3) return '<div class="prompt">按节拍继续</div>';
  if (kind === 0) return current
    ? fretboard(events, current, hint, beat) + (current.stroke ? pickCue(events, current, beat, hint) : '')
    : '<div class="prompt">休息</div>';
  if (kind === 1) return rhythmGrid(events, beat, hint);
  if (kind === 2) {
    if (!current) return '<div class="prompt">保持节拍</div>';
    if (hint === 2) return `<div class="prompt">${current.chord}</div>`;
    const bar = current.barBeats ?? 4;
    const barStart = Math.floor(beat / bar) * bar;
    const grid = current.rhythm ? rhythmGrid(events.filter(event => event.at >= barStart && event.at < barStart + bar), beat % bar, 0) : '';
    if (current.chord === '闷音') return `<div class="muted-cue"><strong>✋ 左手轻捂六根弦</strong><small>只练右手：拍子稳，重音清楚</small></div>${grid}`;
    return `<div class="chord-practice">
      <div class="chord-current"><small>当前和弦</small>${chordDiagram(current.chord, hint === 0)}</div>
      ${hint === 0 ? `<div class="chord-preview ${beat % bar >= bar - 1 ? 'prepare' : ''}">
        <small>${beat % bar >= bar - 1 ? '下一拍换' : '下一和弦'}</small>${chordDiagram(current.next, true)}
      </div>` : ''}
    </div>${grid}`;
  }
  if (hint === 2) return `<div class="prompt">${current ? current.string + ' 弦 · ' + current.fret + ' 品' : '休止'}</div>`;
  return tab(events, beat, hint);
}
