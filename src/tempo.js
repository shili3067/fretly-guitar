// 速度不再按累计时长上锁：能不能提速由「速度阶梯」（连续 3 遍弹干净）决定。
export const tempoPresets = [50, 60, 70, 80, 100, 120];
export const TEMPO_MIN = 30;
export const TEMPO_MAX = 200;

export function createTempo(root, { onChange }) {
  root.innerHTML = '<label class="tempo-slider"><button type="button" class="tempo-step" data-step="-2" aria-label="慢一点，降低 2 BPM" title="快捷键 -">慢一点 <kbd>-</kbd></button><output class="tempo-value"></output><input aria-label="速度 BPM" type="range" min="30" max="160" step="1"><button type="button" class="tempo-step" data-step="2" aria-label="快一点，提高 2 BPM" title="快捷键 +">快一点 <kbd>+</kbd></button></label><button type="button" class="tempo-source btn btn-sm btn-outline-light" hidden></button><details><summary>预设</summary><div class="tempo-menu"><div class="choices" aria-label="速度预设"></div><small class="tempo-cap">不确定时从慢速开始，弹干净 3 遍再加速。</small></div></details>';
  const buttons = root.querySelector('.choices');
  const input = root.querySelector('input');
  const clamp = value => Math.min(TEMPO_MAX, Math.max(TEMPO_MIN, Math.round(Number(value) || 50)));
  const showValue = () => {
    root.querySelector('.tempo-value').textContent = `${input.value} BPM`;
    input.setAttribute('aria-valuetext', `${input.value} BPM`);
    const progress = (Number(input.value) - TEMPO_MIN) / (Number(input.max) - TEMPO_MIN) * 100;
    input.style.setProperty('--tempo-fill', `${progress}%`);
  };
  input.oninput = () => { showValue(); onChange(clamp(input.value)); };
  for (const step of root.querySelectorAll('[data-step]')) {
    step.onclick = () => onChange(clamp(Number(input.value) + Number(step.dataset.step)));
  }
  const source = root.querySelector('.tempo-source');
  let rendered = null;
  let renderedSource;
  function render(bpm, sourceBpm) {
    if (sourceBpm !== renderedSource) {
      renderedSource = sourceBpm;
      source.hidden = !sourceBpm;
      source.textContent = sourceBpm ? `原谱 ${sourceBpm} BPM` : '';
      source.onclick = sourceBpm ? () => onChange(clamp(sourceBpm)) : null;
    }
    if (rendered === bpm) return;
    rendered = bpm;
    input.max = String(Math.max(160, bpm));
    input.value = String(clamp(bpm));
    showValue();
    buttons.replaceChildren(...tempoPresets.map(value => {
      const button = document.createElement('button');
      button.className = 'btn btn-sm btn-outline-light';
      button.textContent = String(value);
      button.setAttribute('aria-pressed', String(bpm === value));
      button.onclick = () => { onChange(value); root.querySelector('details').open = false; };
      return button;
    }));
  }
  return { render, clamp };
}
