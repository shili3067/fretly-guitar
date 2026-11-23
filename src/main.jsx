import { createRoot } from 'react-dom/client';
import 'bootstrap/dist/css/bootstrap.min.css';
import './style.css';
import { App } from './App.jsx';
import { DesktopHome } from './DesktopHome.jsx';
import { DesktopShell, desktopDestination } from './DesktopShell.jsx';

// 不开 StrictMode：练习引擎只能启动一次，开发模式下的双重 effect 会启动两份。
const destination = window.fretlyDesktop ? desktopDestination(location.search) : null;
const desktopPage = destination && destination.id !== 'guitar';
if (destination) {
  document.title = `${destination.label} · 1000 小时`;
}
const page = desktopPage ? <DesktopHome destination={destination} /> : <App />;
createRoot(document.getElementById('root')).render(
  destination ? <DesktopShell destination={destination}>{page}</DesktopShell> : page,
);
