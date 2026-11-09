// 一分钟换和弦（JustinGuitar）：两个和弦来回换，数一分钟内换了几次。目标 30 次，熟练 60 次。
import { chords } from '../lessons.js';
import { chordDiagram } from '../views.js';

const BARRE = ['F', 'Bm', 'F♯m'];
export const changeKey = (a, b) => [a, b].sort().join(' ↔ ');

export function openChanges(dialog, { available, best, initial = [], onResult }) {
  const body = dialog.querySelector('#changesBody');
  const names = available.filter(name => chords[name]);
  let [a, b] = initial.length === 2 ? initial : [names[0], names[1]];
  let timer = null;
  let count = 0;
  let phase = 'setup';

  const options = selected => names.map(name => `<option ${name === selected ? 'selected' : ''}>${name}</option>`).join('');
  function setup() {
    phase = 'setup';
    const record = best(changeKey(a, b));
    body.innerHTML = `<p class="day-note">只练一组最难的转换。不求完美，求快速到位，一秒一次就是 60 次。</p>
      <div class="changes-pick"><select data-a>${options(a)}</select><span>↔</span><select data-b>${options(b)}</select></div>
      <div class="changes-diagrams stage">${chordDiagram(a, true)}${chordDiagram(b, true)}</div>
      <p class="changes-best">${record ? `这组最好成绩 <strong>${record}</strong> 次` : '这组还没测过'} · 目标 30 次，熟练 60 次</p>
      <button class="btn btn-warning btn-lg w-100" data-go>开始 60 秒</button>`;
    body.querySelector('[data-a]').onchange = event => { a = event.target.value; setup(); };
    body.querySelector('[data-b]').onchange = event => { b = event.target.value; setup(); };
    body.querySelector('[data-go]').onclick = countdown;
  }
  function countdown() {
    if (a === b) { body.querySelector('.changes-best').textContent = '选两个不同的和弦'; return; }
    phase = 'count';
    let left = 3;
    body.innerHTML = `<div class="changes-big">${left}</div><p class="day-note">先按好 ${a}</p>`;
    timer = setInterval(() => {
      left--;
      if (left > 0) body.querySelector('.changes-big').textContent = String(left);
      else { clearInterval(timer); run(); }
    }, 1000);
  }
  function run() {
    phase = 'run';
    count = 0;
    const end = performance.now() + 60_000;
    body.innerHTML = `<div class="changes-run"><div class="changes-clock">60</div><div class="changes-now"><span data-now>${a}</span> → <span data-next>${b}</span></div>
      <button class="btn btn-warning changes-tap" data-tap>换好了 +1<small>空格 / J</small></button><div class="changes-count">0</div></div>`;
    body.querySelector('[data-tap]').onclick = tap;
    timer = setInterval(() => {
      const left = Math.max(0, Math.ceil((end - performance.now()) / 1000));
      body.querySelector('.changes-clock').textContent = String(left);
      if (left <= 0) { clearInterval(timer); finish(); }
    }, 100);
  }
  function tap() {
    if (phase !== 'run') return;
    count++;
    body.querySelector('.changes-count').textContent = String(count);
    body.querySelector('[data-now]').textContent = count % 2 ? b : a;
    body.querySelector('[data-next]').textContent = count % 2 ? a : b;
  }
  function finish() {
    phase = 'done';
    const key = changeKey(a, b);
    const previous = best(key) ?? 0;
    onResult({ key, count, barre: BARRE.includes(a) || BARRE.includes(b), record: count > previous });
    body.innerHTML = `<div class="changes-result"><small>${key}</small><strong>${count}</strong><span>次 / 分钟</span>
      <p>${count > previous ? (previous ? `新纪录！比上次多 ${count - previous} 次` : '第一次成绩已记录') : `最好成绩 ${previous} 次`}</p></div>
      <div class="choices"><button class="btn btn-warning" data-again>再来一次</button><button class="btn btn-outline-light" data-setup>换一组</button></div>`;
    body.querySelector('[data-again]').onclick = countdown;
    body.querySelector('[data-setup]').onclick = setup;
  }
  const onKey = event => {
    if (phase === 'run' && (event.code === 'Space' || event.code === 'KeyJ')) { event.preventDefault(); tap(); }
  };
  dialog.addEventListener('keydown', onKey);
  dialog.addEventListener('close', () => { clearInterval(timer); phase = 'closed'; dialog.removeEventListener('keydown', onKey); }, { once: true });
  setup();
  dialog.showModal();
}
