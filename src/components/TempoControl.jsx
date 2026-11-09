import { useRef } from 'react';
import { TEMPO_MIN, tempoPresets } from '../tempo.js';
import { actions, useUi } from './ui-store.js';

export function TempoControl() {
  const tempo = useUi('tempo');
  const menu = useRef(null);
  if (!tempo) return null;
  const { bpm, source } = tempo;
  const max = Math.max(160, bpm);
  const fill = (bpm - TEMPO_MIN) / (max - TEMPO_MIN) * 100;
  return (
    <>
      <label className="tempo-slider">
        <button type="button" className="tempo-step" data-step="-2" aria-label="慢一点，降低 2 BPM" title="快捷键 -" onClick={() => actions.setBpm(bpm - 2)}>慢一点 <kbd>-</kbd></button>
        <output className="tempo-value">{bpm} BPM</output>
        <input aria-label="速度 BPM" aria-valuetext={`${bpm} BPM`} type="range" min={TEMPO_MIN} max={max} step="1" value={bpm} style={{ '--tempo-fill': `${fill}%` }} onChange={event => actions.setBpm(event.target.value)} />
        <button type="button" className="tempo-step" data-step="2" aria-label="快一点，提高 2 BPM" title="快捷键 +" onClick={() => actions.setBpm(bpm + 2)}>快一点 <kbd>+</kbd></button>
      </label>
      {source && <button type="button" className="tempo-source btn btn-sm btn-outline-light" onClick={() => actions.setBpm(source)}>原谱 {source} BPM</button>}
      <details ref={menu}>
        <summary>预设</summary>
        <div className="tempo-menu">
          <div className="choices" aria-label="速度预设">
            {tempoPresets.map(value => (
              <button key={value} className="btn btn-sm btn-outline-light" aria-pressed={bpm === value} onClick={() => { actions.setBpm(value); menu.current.open = false; }}>{value}</button>
            ))}
          </div>
          <small className="tempo-cap">不确定时从慢速开始，弹干净 3 遍再加速。</small>
        </div>
      </details>
    </>
  );
}
