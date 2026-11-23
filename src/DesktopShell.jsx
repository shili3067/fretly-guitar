import { useCallback, useEffect, useState } from 'react';
import skills from '../desktop/skills.json';
import { milestoneCelebrated } from './milestone-celebration.js';
import { MilestoneCelebration } from './components/shell/MilestoneCelebration.jsx';

const destinations = [
  { id: 'overview', label: '首页' },
  ...skills.map(skill => ({ id: skill.id, label: skill.name })),
  { id: 'library', label: '资料库' },
];

export function desktopDestination(search) {
  const params = new URLSearchParams(search);
  return destinations.find(item => item.id === (params.has('practice') ? 'guitar' : params.get('space'))) ?? destinations[0];
}

export function DesktopShell({ destination, children }) {
  const [returnPrompt, setReturnPrompt] = useState(false);
  const [celebration, setCelebration] = useState(null);
  const finishCelebration = useCallback(() => setCelebration(null), []);
  useEffect(() => {
    const show = event => setCelebration(event.detail);
    window.addEventListener(milestoneCelebrated, show);
    return () => window.removeEventListener(milestoneCelebrated, show);
  }, []);
  useEffect(() => {
    // 首页不需要 Esc 退出；所有子页面（吉他、香味实验室、健身、摄影等）均统一支持 Esc 退出
    if (destination.id === 'overview') return;
    let timer;
    function onKeyDown(event) {
      if (event.key !== 'Escape' || event.defaultPrevented || event.repeat || event.isComposing ||
          document.fullscreenElement || document.querySelector('dialog[open], .modal.show, [data-modal-open="true"]') ||
          event.target.closest?.('input, textarea, select, [contenteditable]')) return;
      if (timer) {
        location.assign('./');
        return;
      }
      setReturnPrompt(true);
      timer = setTimeout(() => {
        timer = undefined;
        setReturnPrompt(false);
      }, 2500);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      clearTimeout(timer);
    };
  }, [destination.id]);

  return (
    <div className={`th-pane${destination.id === 'guitar' ? ' th-practice-pane' : ''}${destination.id !== 'overview' ? ' th-subpage-pane' : ''}`}>
      {children}
      {returnPrompt && <div className="th-return-prompt" role="status">再按一次 Esc 返回首页</div>}
      {celebration !== null && <MilestoneCelebration key={celebration} hours={celebration} onFinish={finishCelebration} />}
    </div>
  );

}
