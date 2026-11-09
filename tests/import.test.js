import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { decodeScore, importSystems } from '../src/import/nier.js';
import { parseXml, serialize } from '../src/import/xml.js';

const dir = name => path.join('assets/scores', name);
const systemsHtml = name => fs.readdirSync(dir(name)).filter(file => /^system-\d+\.svg$/.test(file)).sort()
  .map(file => fs.readFileSync(path.join(dir(name), file), 'utf8')).join('\n');

test('XML 解析与序列化往返', () => {
  const node = parseXml('<svg width="1"><g class="a"><text x="1">A&amp;B</text><rect x="2"/></g></svg>');
  assert.equal(node.children[0].children[0].text, 'A&B');
  assert.equal(serialize(node), '<svg width="1"><g class="a"><text x="1">A&amp;B</text><rect x="2"></rect></g></svg>');
});

for (const [name, meter] of [['internationale-fingerstyle', 4], ['cong-cong', 3]]) {
  test(`重新导入 ${name}，小节与音符和原来一致`, async () => {
    const { bars: expectedBars } = await import(`../assets/scores/${name}/bars.js`);
    const { events: expected } = await import(`../assets/scores/${name}/events.js`);
    const { systems, bars } = importSystems(systemsHtml(name));
    assert.equal(bars.length, expectedBars.length);
    bars.forEach((bar, i) => { assert.equal(bar[0], expectedBars[i][0]); assert.ok(Math.abs(bar[1] - expectedBars[i][1]) < 0.02); });
    const { events } = decodeScore(systems, bars, meter);
    const same = events.filter((event, i) => expected[i] && Math.abs(event.at - expected[i].at) < 1e-6
      && event.duration === expected[i].duration && event.notes.join() === expected[i].notes.join()).length;
    assert.ok(same / expected.length > 0.97, `${same}/${expected.length} 一致`);
  });
}

test('缩放无关：把谱缩小 0.9 倍再导入，结果相同', async () => {
  const html = systemsHtml('internationale-fingerstyle');
  const shrink = html.replace(/(x|y|width|height)="([\d.]+)"/g, (_, k, v) => `${k}="${Number(v) * 0.9}"`)
    .replace(/ d="([^"]+)"/g, (_, d) => ` d="${d.replace(/-?\d+(?:\.\d+)?/g, n => String(Number(n) * 0.9))}"`);
  const a = decodeScore(...Object.values(importSystems(html)), 4).events;
  const b = decodeScore(...Object.values(importSystems(shrink)), 4).events;
  assert.equal(b.length, a.length);
  assert.deepEqual(b.map(e => e.notes.join()), a.map(e => e.notes.join()));
});

test('斯卡布罗集市 56 小节和三连音解码，无空掉的小节', () => {
  const { systems, bars } = importSystems(systemsHtml('scarborough'));
  const { events, warnings } = decodeScore(systems, bars, 3);
  assert.equal(bars.length, 56);
  assert.deepEqual(warnings, []);
  for (const bar of [25, 47]) {
    const notes = events.filter(e => e.at >= (bar-1)*3 && e.at < bar*3);
    assert.equal(notes.length, 8);
    assert.equal(notes.filter(e => Math.abs(e.duration - 1/6) < 1e-6).length, 3);
    assert.ok(Math.abs(notes.reduce((n,e)=>n+e.duration,0)-3)<1e-6);
  }
});
