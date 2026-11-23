// 导入的曲谱：data/scores/<id>/ 下存 meta.json、bars.json、events.json 和每行谱的 SVG。
import fs from 'node:fs';
import path from 'node:path';

const ID = /^[A-Za-z0-9_-]{1,64}$/;
const FILE = /^system-\d{2,3}\.svg$/;
const TRACKS = new Set(['finger', 'sing', 'strum']);

function slug(text) {
  const base = String(text ?? '').match(/[A-Za-z0-9]+/g)?.join('-').slice(0, 40);
  return base || Date.now().toString(36);
}

export function createScoreLibrary(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const folder = id => {
    if (!ID.test(id)) throw new Error('曲谱 ID 不合法');
    return path.join(dir, id);
  };
  const readJson = file => JSON.parse(fs.readFileSync(file, 'utf8'));

  return {
    list() {
      return fs.readdirSync(dir).filter(id => ID.test(id) && fs.existsSync(path.join(dir, id, 'meta.json')))
        .map(id => readJson(path.join(dir, id, 'meta.json')))
        .sort((a, b) => (a.importedAt ?? 0) - (b.importedAt ?? 0));
    },
    get(id) {
      const base = folder(id);
      if (!fs.existsSync(path.join(base, 'meta.json'))) return null;
      return { meta: readJson(path.join(base, 'meta.json')), bars: readJson(path.join(base, 'bars.json')), events: readJson(path.join(base, 'events.json')) };
    },
    file(id, name) {
      if (!FILE.test(name)) return null;
      const file = path.join(folder(id), name);
      return fs.existsSync(file) ? fs.readFileSync(file) : null;
    },
    systems(id) {
      const base = folder(id);
      return fs.readdirSync(base).filter(name => FILE.test(name)).sort()
        .map(name => ({ name, svg: fs.readFileSync(path.join(base, name), 'utf8') }));
    },
    save({ meta = {}, systems, bars, events }, { preserveImportedAt = false } = {}) {
      if (!Array.isArray(systems) || !systems.length || !Array.isArray(bars) || !bars.length || !Array.isArray(events)) throw new Error('曲谱内容不完整');
      for (const system of systems) {
        if (!FILE.test(system.name) || typeof system.svg !== 'string' || !system.svg.startsWith('<svg') || /<script|on\w+=|javascript:/i.test(system.svg)) {
          throw new Error(`谱行 ${system.name} 不合法`);
        }
      }
      const names = new Set(systems.map(system => system.name));
      if (!bars.every(bar => names.has(bar[0]))) throw new Error('小节引用了不存在的谱行');
      const id = meta.id && ID.test(meta.id) ? meta.id : `${slug(meta.source)}`;
      const base = folder(id);
      fs.rmSync(base, { recursive: true, force: true });
      fs.mkdirSync(base, { recursive: true });
      for (const system of systems) fs.writeFileSync(path.join(base, system.name), system.svg);
      const clean = {
        id,
        title: String(meta.title ?? '导入的谱').slice(0, 80),
        artist: String(meta.artist ?? '').slice(0, 80),
        kind: String(meta.kind ?? '').slice(0, 20),
        track: TRACKS.has(meta.track) ? meta.track : 'finger',
        tier: Math.min(10, Math.max(1, Math.round(Number(meta.tier) || 5))),
        meter: [2, 3, 4, 6].includes(Number(meta.meter)) ? Number(meta.meter) : 4,
        source: String(meta.source ?? '').slice(0, 300),
        bars: bars.length,
        notes: events.length,
        importedAt: preserveImportedAt && Number.isSafeInteger(meta.importedAt) ? meta.importedAt : Date.now(),
      };
      fs.writeFileSync(path.join(base, 'meta.json'), JSON.stringify(clean));
      fs.writeFileSync(path.join(base, 'bars.json'), JSON.stringify(bars));
      fs.writeFileSync(path.join(base, 'events.json'), JSON.stringify(events));
      return clean;
    },
    update(id, patch = {}) {
      const file = path.join(folder(id), 'meta.json');
      if (!fs.existsSync(file)) return null;
      const meta = readJson(file);
      if (patch.title) meta.title = String(patch.title).slice(0, 80);
      if (TRACKS.has(patch.track)) meta.track = patch.track;
      if (patch.tier !== undefined) meta.tier = Math.min(10, Math.max(1, Math.round(Number(patch.tier) || meta.tier)));
      fs.writeFileSync(file, JSON.stringify(meta));
      return meta;
    },
    remove(id) {
      const base = folder(id);
      if (!fs.existsSync(base)) return false;
      fs.rmSync(base, { recursive: true, force: true });
      return true;
    },
  };
}
