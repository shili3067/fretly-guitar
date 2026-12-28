// 掌握比例来自明确确认的段落，练习分钟不冒充掌握程度。
export function songProgress(song, score, state) {
  const bars = score ? Math.ceil(score.length / (score.meter ?? 4)) : 0;
  const total = bars ? Math.ceil(bars / 4) : 0;
  const done = Boolean(state.mastered?.[song.id]);
  const sections = done ? total : Math.max(0, Math.min(total, state.sectionMastery?.[song.id] ?? 0));
  const minutes = Math.floor((state.progress?.songTime?.[song.id] ?? 0) / 60_000);
  const percent = done ? 100 : total ? Math.round(sections / total * 100) : 0;
  return { sections, total, minutes, percent, done, label: done ? '全曲已掌握' : total ? `已掌握 ${sections}/${total} 段` : song.reference ? '计时练习' : '待导入 SVG' };
}
