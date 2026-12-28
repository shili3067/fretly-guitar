import { useRef, useEffect } from 'react';
import { TEMPO_MAX, TEMPO_MIN, tempoPresets } from '../tempo.js';
import { actions, useUi } from './ui-store.js';

export function TempoControl() {
  const tempo = useUi('tempo');
  const menu = useRef(null);
  useEffect(() => {
    const dismiss = event => {
      const node = menu.current;
      if (!node?.open) return;
      if (event.type === 'keydown' && event.key !== 'Escape') return;
      if (event.type === 'pointerdown' && node.contains(event.target)) return;
      node.open = false;
      if (event.key === 'Escape') node.querySelector('summary').focus();
    };
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', dismiss);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('keydown', dismiss);
    };
  }, []);
  if (!tempo) return null;
  const { bpm, source } = tempo;
  const max = TEMPO_MAX;
  const fill = (bpm - TEMPO_MIN) / (max - TEMPO_MIN) * 100;
  return (
    <>
      <div className="tempo-slider" role="group" aria-label="跟练速度">
        <button type="button" className="tempo-step" disabled={bpm <= TEMPO_MIN} data-step="-2" aria-label="慢一点，降低 2 BPM" title="降低 2 BPM (-)" onClick={() => actions.setBpm(bpm - 2)}>−</button>
        <output className="tempo-value">{bpm} BPM</output>
        <input aria-label="速度 BPM" aria-valuetext={`${bpm} BPM`} type="range" min={TEMPO_MIN} max={max} step="1" value={bpm} style={{ '--tempo-fill': `${fill}%` }} onChange={event => actions.setBpm(event.target.value)} />
        <button type="button" className="tempo-step" disabled={bpm >= TEMPO_MAX} data-step="2" aria-label="快一点，提高 2 BPM" title="提高 2 BPM (+)" onClick={() => actions.setBpm(bpm + 2)}>+</button>
      </div>
      {source && <button type="button" className="tempo-source btn btn-sm btn-outline-light" onClick={() => actions.setBpm(source)}>原速 {source}</button>}
      <details ref={menu}>
        <summary>预设</summary>
        <div className="tempo-menu">
          <div className="choices" aria-label="速度预设">
            {tempoPresets.map(value => (
              <button key={value} className="btn btn-sm btn-outline-light" aria-pressed={bpm === value} onClick={() => { actions.setBpm(value); menu.current.open = false; }}>{value}</button>
            ))}
          </div>
          {source && <div className="choices tempo-ratios" aria-label="按原速练习">
            {[0.5, 0.75, 0.9, 1].map(ratio => {
              const target = Math.round(source * ratio);
              return <button key={ratio} disabled={target < TEMPO_MIN || target > TEMPO_MAX} className="btn btn-sm btn-outline-light" aria-pressed={bpm === target}
                onClick={() => { actions.setBpm(target); menu.current.open = false; }}>{ratio * 100}% · {target}</button>;
            })}
          </div>}
        </div>
      </details>
    </>
  );
}
