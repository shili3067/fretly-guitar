// 公有领域曲目的站内编配（自己写的谱，不涉及版权）。
// 每小节是 [音名, 拍数] 的列表；音名为 null 表示休止。
const POS = {
  G3: [3, 0, 0], C4: [2, 1, 1], D4: [2, 3, 3], E4: [1, 0, 0], F4: [1, 1, 1], G4: [1, 3, 3],
};
const MIDI = { G3: 55, C4: 60, D4: 62, E4: 64, F4: 65, G4: 67 };

function build(bars) {
  return {
    length: bars.length * 4,
    events: bars.flatMap((bar, index) => {
      let at = index * 4;
      return bar.flatMap(([name, duration]) => {
        const start = at;
        at += duration;
        if (!name) return [];
        const [string, fret, finger] = POS[name];
        return [{ at: start, duration, string, fret, finger, notes: [MIDI[name]] }];
      });
    }),
  };
}

// 《欢乐颂》贝多芬第九交响曲主题，C 调，只用 1、2 弦前三品 + 3 弦空弦。
const q = name => [name, 1];
const a1 = [q('E4'), q('E4'), q('F4'), q('G4')];
const a2 = [q('G4'), q('F4'), q('E4'), q('D4')];
const a3 = [q('C4'), q('C4'), q('D4'), q('E4')];
const endA = [['E4', 1.5], ['D4', 0.5], ['D4', 2]];
const endB = [['D4', 1.5], ['C4', 0.5], ['C4', 2]];
const b1 = [q('D4'), q('D4'), q('E4'), q('C4')];
const b2 = [q('D4'), ['E4', 0.5], ['F4', 0.5], q('E4'), q('C4')];
const b3 = [q('D4'), ['E4', 0.5], ['F4', 0.5], q('E4'), q('D4')];
const b4 = [q('C4'), q('D4'), ['G3', 2]];

export const odeToJoy = build([a1, a2, a3, endA, a1, a2, a3, endB, b1, b2, b3, b4, a1, a2, a3, endB]);
