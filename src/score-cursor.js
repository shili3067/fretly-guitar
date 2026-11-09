/** 光标位置：在当前音和下一个音之间连续移动，长音时也不会停在原地 */
export function cursorX(events, beat, { left, right, barStart, barEnd }) {
  const note = events.findLast(event => event.at <= beat);
  const next = events.find(event => event.at > beat);
  const fromX = note?.x ?? left + 1;
  const fromAt = note?.at ?? barStart;
  const toX = next?.x ?? right - 1;
  const toAt = next?.at ?? barEnd;
  const progress = toAt > fromAt ? Math.min(1, Math.max(0, (beat - fromAt) / (toAt - fromAt))) : 0;
  return Math.min(right - 1, Math.max(left + 1, fromX + (toX - fromX) * progress));
}
