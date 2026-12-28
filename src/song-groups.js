// 内置谱标题约定为「曲名 · 版本」。同名异曲指定不同 workId，导入谱默认独立。
export function versionName(song) {
  if (song.reference) return song.version || '弹唱';
  if (song.track !== 'finger') return song.track === 'strum' ? '扫弦' : '弹唱';
  return song.version || (song.tier <= 3 ? '简单' : song.tier <= 6 ? '中级' : '困难');
}

export function groupSongs(songs) {
  const groups = new Map();
  for (const song of songs) {
    const title = song.work || song.title.split(' · ')[0];
    const id = song.workId || (song.imported ? song.id : title.toLowerCase());
    if (!groups.has(id)) groups.set(id, { id, title, versions: [] });
    groups.get(id).versions.push(song);
  }
  const order = ['简单', '中级', '困难', '弹唱', '扫弦'];
  for (const group of groups.values()) {
    group.versions.sort((a, b) => order.indexOf(versionName(a)) - order.indexOf(versionName(b)) || a.tier - b.tier);
  }
  return [...groups.values()];
}
