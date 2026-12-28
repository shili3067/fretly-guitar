import test from 'node:test';
import assert from 'node:assert/strict';
import { chordSongs, selectedChordSong, songSettingsFor } from '../src/chord-songs.js';
import { chordExercise, chords } from '../src/lessons.js';
import { chordRhythmPatterns } from '../src/curriculum.js';
import { clampTempo } from '../src/tempo.js';

test('选歌练伴奏 · 两组预设逐小节匹配指法、动作、拍号和速度', () => {
  assert.equal(new Set(chordSongs.map(song => song.id)).size, chordSongs.length);
  for (const hand of ['arp', 'strum']) {
    const list = chordSongs.filter(song => song.hand === hand);
    assert.ok(list.length >= 5);
    for (const song of list) {
      assert.equal(clampTempo(song.bpm), song.bpm);
      const settings = songSettingsFor(song);
      assert.equal(selectedChordSong(JSON.parse(JSON.stringify(settings))), song);
      const pattern = chordRhythmPatterns[settings.chordRhythm];
      const score = chordExercise(0, settings.chordRhythm, song);
      assert.equal(score.meter, song.meter);
      assert.equal(score.length, song.chords.length * score.meter);
      assert.equal(score.backing.length, song.chords.length);
      for (const [bar, name] of song.chords.entries()) {
        assert.ok(chords[name]);
        const events = score.events.filter(e => Math.floor(e.at / score.meter) === bar);
        assert.equal(events.map(e => e.arrow).join(' '), pattern.strokes);
        assert.equal(events.at(-1).at + events.at(-1).duration, (bar + 1) * score.meter);
        for (const event of events) {
          assert.equal(event.chord, name);
          assert.equal(event.next, song.chords[(bar + 1) % song.chords.length]);
          assert.ok(event.notes.every(Number.isFinite));
          if (hand === 'arp') assert.equal(event.notes.length, 1);
        }
      }
    }
  }
});

test('从闷音切到分解，再换三拍扫弦，清除选歌后恢复原练习', () => {
  const config = { level: 0, hint: 3 };
  for (const id of ['canon', 'birthday']) {
    Object.assign(config, songSettingsFor(chordSongs.find(song => song.id === id)));
    const score = chordExercise(config.level, config.chordRhythm, selectedChordSong(config));
    assert.equal(score.meter, id === 'canon' ? 4 : 3);
    assert.equal(config.hint, 0);
    assert.equal(score.events[0].chord, 'C');
  }
  delete config.chordSong;
  assert.equal(chordExercise(config.level, config.chordRhythm, selectedChordSong(config)).events[0].chord, '闷音');
});

test('华语流行与基础各五首，恢复设置后保持分类和完整低音', () => {
  for (const hand of ['arp', 'strum']) {
    const pop = chordSongs.filter(song => song.hand === hand && song.category === 'pop');
    assert.ok(pop.length >= 5 && new Set(pop.map(s => s.pattern)).size >= 5);
    assert.ok(chordSongs.filter(song => song.hand === hand && song.category === 'basic').length >= 5);
    for (const song of pop) {
      assert.ok(song.artist);
      assert.ok(chordExercise(0, song.chordRhythm, song).backing.every(note => Number.isFinite(note.midi)));
    }
  }
  assert.equal(selectedChordSong({ chordSong: 'bee' }).category, 'basic');
});

test('同名作品分开记时，指弹与弹唱按版本分组，外链不冒充可播放谱', async () => {
  const { songs } = await import('../src/curriculum.js');
  const { songScores } = await import('../src/lessons.js');
  const { groupSongs, versionName } = await import('../src/song-groups.js');
  const { songProgress } = await import('../src/progress/song.js');
  const refs = songs.filter(song => song.reference);
  for (const song of refs) {
    assert.equal(songScores[song.id], undefined);
    for (const [, url] of song.links ?? []) assert.equal(new URL(url).protocol, 'https:');
  }
  const groups = groupSongs(refs);
  for (const title of ['爱河', '海鸥', '在雨中']) {
    const tracks = groups.filter(g => g.title === title).map(g => g.versions[0]);
    assert.equal(new Set(tracks.map(song => song.artist)).size, 2);
    const state = { progress: { songTime: { [tracks[0].id]: 125000 } } };
    assert.deepEqual(tracks.map(song => songProgress(song, undefined, state).minutes), [2, 0]);
  }
  for (const title of ['十万嬉皮', '东方之珠']) {
    assert.deepEqual(groups.find(g => g.title === title).versions.map(versionName), ['指弹', '弹唱']);
  }
  assert.equal(refs.find(s => s.exercise === 'night-star').artist, '逃跑计划');
  assert.equal(refs.find(s => s.artist === '石岩').links, undefined);
});
