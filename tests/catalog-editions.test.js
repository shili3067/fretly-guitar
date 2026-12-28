import test from 'node:test';
import assert from 'node:assert/strict';
import { songs } from '../src/curriculum.js';
import { songScores } from '../src/lessons.js';
import { groupSongs, versionName } from '../src/song-groups.js';

const score = id => songScores[id].levels[0][1];
test('分级版保持小节、反复与夹位，三个难度的拨弦内容不同', () => {
  const groups = groupSongs(songs.filter(s => s.playable && s.track === 'finger'));
  for (const title of ['友谊地久天长', '寂静之声', 'City of Stars', 'Creep', '一步之遥', 'Shape of My Heart']) {
    const { versions } = groups.find(group => group.title === title);
    assert.deepEqual(versions.map(versionName), ['简单', '中级', '困难']);
    const original = score(versions[2].id);
    const counts = [];
    for (const song of versions) {
      const s = score(song.id);
      assert.equal(s.length, original.length);
      assert.deepEqual(s.repeats ?? [], original.repeats ?? []);
      counts.push(s.events.flatMap(e => e.notes).length);
      for (const e of s.events.filter(e => e.parts)) {
        assert.equal(new Set(e.parts.map(p => p.string)).size, e.notes.length);
        assert.deepEqual(e.notes, e.parts.map(p => [64,59,55,50,45,40][p.string - 1] + p.fret + (song.capo ?? 0)));
      }
    }
    assert.ok(counts[0] < counts[1] && counts[1] < counts[2], title);
  }
});

test('12/8 的长音下持续拨弦，终止和弦保留整小节', () => {
  for (const stage of ['easy', 'mid', 'hard']) {
    const s = score('end-of-world-' + stage);
    assert.equal(s.clickStep, 1.5);
    s.events.slice(1).forEach((e, i) => assert.ok(e.at - s.events[i].at <= 1.5, stage + ' ' + e.at));
    assert.equal(s.events.at(-1).at, 210);
  }
});

test('一万次悲伤保留弱起、十六分和跨小节延音，Butter-Fly 区分 G#m 和 C', () => {
  const lead = score('yi-wan-ci-fs').events.filter(e => e.parts[0].role === 'melody');
  assert.deepEqual(lead.slice(0, 5).map(e => [e.at, e.notes[0]]), [[3.5,50],[4,57],[4.25,59],[7.5,50],[8,62]]);
  assert.ok(lead.some(e => e.at === 23.75));
  assert.ok(!lead.some(e => e.at === 24 || e.at === 52));
  const b = score('butter-fly');
  assert.deepEqual(b.chords.slice(4,7), ['G#m','A',['C','D']]);
  assert.equal(b.events.find(e => e.at === 18.5).notes[0], 56);
});
