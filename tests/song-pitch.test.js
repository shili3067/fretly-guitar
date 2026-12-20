import test from 'node:test';
import assert from 'node:assert/strict';
import { songPitch, capoLabel } from '../src/song-pitch.js';

test('谱面的变调夹已经计入原调，移动夹位只改变相差的半音', () => {
  const song = { key: 'F', capo: 3 };
  assert.deepEqual(songPitch(song), { key: 'F', original: 3, fret: 3 });
  assert.deepEqual(songPitch(song, -3), { key: 'D', original: 3, fret: 0 });
  assert.equal(songPitch({ key: 'E♭', capo: 3 }, -3).key, 'C');
  assert.equal(songPitch({ key: 'B' }, 1).key, 'C');
  assert.equal(capoLabel(songPitch({ key: 'D' }).fret), '不夹');
  assert.equal(songPitch({}).key, undefined);
});

test('天空之城单音版夹品变化后保留小调', () => {
  assert.equal(songPitch({ key: 'Em' }, 1).key, 'Fm');
});
