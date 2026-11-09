import { createRoot } from 'react-dom/client';
import 'bootstrap/dist/css/bootstrap.min.css';
import './style.css';
import { App } from './App.jsx';

// 不开 StrictMode：练习引擎只能启动一次，开发模式下的双重 effect 会启动两份。
createRoot(document.getElementById('root')).render(<App />);
