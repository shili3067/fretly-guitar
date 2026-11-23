import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

const colors = ['#fda16f', '#e7889e', '#75ccaa', '#b19af5', '#79b9f5', '#f2d16d'];

export function MilestoneCelebration({ hours, onFinish }) {
  const [pieces] = useState(() => Array.from({ length: 108 }, (_, index) => ({
    '--x': `${(index + Math.random()) / 108 * 100}%`,
    '--delay': `${Math.random() * 0.55}s`,
    '--fall': `${1.65 + Math.random() * 0.8}s`,
    '--drift': `${Math.round(Math.random() * 220 - 110)}px`,
    '--spin': `${Math.round(Math.random() * 1440 - 720)}deg`,
    '--color': colors[index % colors.length],
  })));

  useEffect(() => {
    const timer = setTimeout(onFinish, 3200);
    return () => clearTimeout(timer);
  }, [onFinish]);

  return createPortal(
    <div className="th-celebration" role="status">
      <div className="th-confetti" aria-hidden="true">
        {pieces.map((style, index) => <i key={index} style={style} />)}
      </div>
      <strong>{hours === 1000 ? '你做到了' : `${hours} 小时达成`}</strong>
    </div>,
    document.body,
  );
}
