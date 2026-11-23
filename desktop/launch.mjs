import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
let local;
try { local = createRequire(import.meta.url)('electron'); }
catch { /* 兼容已有的 Electron Fiddle 或手动指定的运行时。 */ }
const fiddle = join(homedir(), 'Library', 'Application Support', 'Electron Fiddle', 'electron-bin', 'current',
  'Electron.app', 'Contents', 'MacOS', 'Electron');
const runtime = process.env.FRETLY_ELECTRON || [local, fiddle].find(file => file && existsSync(file));
if (!runtime) {
  console.error('未找到 Electron。请运行 pnpm install，或用 FRETLY_ELECTRON 指向运行时。');
  process.exit(1);
}
const child = spawn(runtime, [join(root, 'desktop', 'main.cjs'), ...process.argv.slice(2)], {
  cwd: root, stdio: 'inherit',
});
child.on('error', error => { console.error(error.message); process.exitCode = 1; });
child.on('exit', code => { process.exitCode = code ?? 1; });
