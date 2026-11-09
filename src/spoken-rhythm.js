// Lengths are measured in sixteenth notes. One 4/4 measure has sixteen cells.
export const spokenRhythms = [
  { name: '倒车请注意', lengths: [2, 2, 1, 1, 2], minutes: 0, cue: '倒、车各半拍，请、注挤在半拍里，意再占半拍。' },
  { name: '中国队加油', lengths: [1, 1, 2, 2, 2], minutes: 25, cue: '中、国先快读，队、加、油各占半拍。' },
  { name: '小兔子乖乖', lengths: [2, 1, 1, 2, 2], minutes: 45, cue: '小占半拍，兔、子接着快读，乖、乖回到半拍。' },
  { name: '哎呀妈呀', lengths: [3, 1, 2, 2], minutes: 70, cue: '哎拖四分之三拍，呀短，妈、呀各半拍。' },
  { name: '必须滴', lengths: [1, 2, 1], minutes: 90, cue: '必短、须长、滴短。一个词一拍，念两遍是两拍。' },
  { name: '预备开始', lengths: [2, 4, 1, 1], minutes: 120, cue: '预半拍，备从反拍拉长一整拍，开、始各四分之一拍。' },
];

export function spokenCells(phrase) {
  const chars = Array.from(phrase.name);
  const pattern = chars.flatMap((char, i) => [char, ...Array(phrase.lengths[i] - 1).fill('')]);
  return Array.from({ length: 16 }, (_, i) => pattern[i % pattern.length]);
}
