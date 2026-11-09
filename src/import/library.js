// 读取本机 Fretly 服务里导入的曲谱，注册成可跟练的曲目。
import { svgScore } from '../lessons.js';

export const importedId = id => `imp-${id}`;

export async function loadImported(api = './api/scores') {
  const response = await fetch(api);
  if (!response.ok) throw new Error(String(response.status));
  const list = await response.json();
  const scores = await Promise.all(list.map(async meta => {
    const detail = await (await fetch(`${api}/${meta.id}`)).json();
    return { ...detail, meta };
  }));
  return scores.map(({ meta, bars, events }) => ({
    song: {
      id: importedId(meta.id), sourceId: meta.id, imported: true, playable: true,
      track: meta.track, tier: meta.tier, title: meta.title, artist: meta.artist || '有谱么',
      skill: `${meta.kind || '导入的谱'} · ${meta.bars} 小节`, url: meta.source,
    },
    score: svgScore(meta.title, meta.id, bars, events, meta.meter, `${api}/${meta.id}/`),
  }));
}

export async function updateImported(id, patch, api = './api/scores') {
  const response = await fetch(`${api}/${id}`, { method: 'PATCH', body: JSON.stringify(patch) });
  if (!response.ok) throw new Error((await response.json()).error ?? response.status);
  return response.json();
}

export async function removeImported(id, api = './api/scores') {
  const response = await fetch(`${api}/${id}`, { method: 'DELETE' });
  return response.ok;
}
