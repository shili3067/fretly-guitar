// 把有谱么导出的 JSON（fretly-<id>.json）转成站内曲谱 assets/scores/<slug>/
//   node scripts/add-yopu.mjs ~/Downloads/fretly-gXg8vAKP.json yi-wan-ci [拍号]
import fs from 'node:fs';
import path from 'node:path';
import { decodeScore } from '../src/import/nier.js';

const [file, slug, meterArg] = process.argv.slice(2);
if (!file || !/^[a-z0-9-]+$/.test(slug ?? '')) { console.error('用法：node scripts/add-yopu.mjs <json> <slug> [拍号]'); process.exit(1); }
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const meter = Number(meterArg) || data.meter || 4;
const dir = path.join('assets/scores', slug);
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });
for (const system of data.systems) {
  if (!/^system-\d+\.svg$/.test(system.name) || /<script|on\w+=/i.test(system.svg)) throw new Error(`谱行不合法：${system.name}`);
  fs.writeFileSync(path.join(dir, system.name), system.svg);
}
const { events, warnings } = decodeScore(data.systems, data.bars, meter);
fs.writeFileSync(path.join(dir, 'bars.js'), `// 来源：${data.source}\nexport const bars = ${JSON.stringify(data.bars)};\n`);
fs.writeFileSync(path.join(dir, 'events.js'), `export const events = [\n${events.map(event => '  ' + JSON.stringify(event)).join(',\n')}\n];\n`);
console.log(`${slug}: ${data.systems.length} 行 · ${data.bars.length} 小节 · ${events.length} 个音 · 拍号 ${meter}${warnings.length ? ` · 异常 ${warnings.join('，')}` : ''}`);
