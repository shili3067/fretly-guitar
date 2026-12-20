import { tabImages } from './scripts/score-glyphs.mjs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { alphaTab } from '@coderline/alphatab-vite';

// 开发时如果本地跑了后端（uvicorn server.app:app --port 8000），/api 会自动转发过去。
const api = { '/api': { target: 'http://127.0.0.1:8000', changeOrigin: true } };

export default defineConfig({
  base: './',
  plugins: [tabImages(), react(), alphaTab()],
  server: { host: '127.0.0.1', port: 4173, strictPort: true, proxy: api },
  preview: { host: '127.0.0.1', port: 4174, strictPort: true, proxy: api },
});
