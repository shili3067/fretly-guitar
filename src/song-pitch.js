// 曲谱事件已含谱面变调夹的音高。存档和播放器只记录相对谱面的半音差。
const keys = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];

export function songPitch(song, offset = 0) {
  const original = song?.capo ?? 0;
  const fret = original + offset;
  const minor = song?.key?.endsWith('m');
  const index = keys.indexOf(minor ? song.key.slice(0, -1) : song?.key);
  const key = index < 0 ? song?.key : keys[(index + offset + 12) % 12] + (minor ? 'm' : '');
  return { original, fret, key };
}

export const capoLabel = fret => fret ? `夹 ${fret} 品` : '不夹';
