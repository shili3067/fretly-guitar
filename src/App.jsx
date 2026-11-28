import { useLayoutEffect } from 'react';
import { AppDialogs } from './components/shell/AppDialogs.jsx';
import { AppHeader } from './components/shell/AppHeader.jsx';
import { PracticePanel } from './components/shell/PracticePanel.jsx';
import { TrainingMenu } from './components/shell/TrainingMenu.jsx';

function reveal() {
  document.documentElement.classList.remove('booting');
  const splash = document.getElementById('splash');
  if (!splash) return;
  splash.classList.add('leaving');
  splash.addEventListener('transitionend', () => splash.remove(), { once: true });
  setTimeout(() => splash.remove(), 340);
}

function bootFailed() {
  if (typeof window.__bootWatchdog === 'function') {
    window.__bootWatchdog('加载失败，请刷新页面重试。');
    return;
  }
  const splash = document.getElementById('splash');
  if (!splash) return;
  splash.querySelector('.splash-bar, .splash-wave')?.remove();
  splash.append(Object.assign(document.createElement('p'), { textContent: '加载失败，请刷新页面重试。' }));
}

// 练习引擎按 id 操作这些节点，所以 App 没有 state，渲染一次后 React 不再改动它们。
export function App() {
  useLayoutEffect(() => {
    import('./practice-engine.js').then(reveal, bootFailed);
  }, []);
  return (
    <>
      <AppHeader />
      <main>
        <TrainingMenu />
        <div className="workspace-content" id="workspaceContent">
          <PracticePanel />
        </div>
      </main>
      <AppDialogs />
    </>
  );
}
